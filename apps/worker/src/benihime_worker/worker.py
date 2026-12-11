from __future__ import annotations

import asyncio
import contextlib
import logging
import os
import socket
import uuid
from dataclasses import dataclass, field
from typing import Any

import httpx
from redis.asyncio import Redis
from redis.exceptions import RedisError

log = logging.getLogger("benihime_worker")

# Must match apps/api/app/core/redis.py
WORKER_GROUP = "workers"


def queue_key(engine: str) -> str:
    return f"benihime:jobs:{engine}"


class Canceled(Exception):
    """Raised inside handle() when the user canceled the job. Let it propagate."""


@dataclass(frozen=True)
class Job:
    id: str
    engine: str
    output: str
    prompt: str
    params: dict[str, Any] = field(default_factory=dict)


class JobContext:
    def __init__(self, worker: Worker, job: Job) -> None:
        self._worker = worker
        self.job = job

    async def progress(self, fraction: float, message: str | None = None) -> None:
        """Report real progress (0..1). Raises Canceled if the user canceled the job."""
        ack = await self._worker._post(
            f"/internal/jobs/{self.job.id}/progress",
            {"progress": max(0.0, min(1.0, fraction)), "message": message},
        )
        if ack.get("cancel"):
            raise Canceled


class Worker:
    """Pulls jobs for one engine from Redis Streams and reports to the Benihime API.

    The worker only dials out (to Redis and the API), so the GPU host needs no public port.
    """

    engine: str = ""
    heartbeat_seconds: float = 10.0
    # Messages left unacknowledged this long (a crashed worker) are reclaimed.
    reclaim_after_ms: int = 15 * 60 * 1000

    def __init__(
        self,
        *,
        api_url: str,
        redis_url: str,
        token: str,
        worker_id: str | None = None,
        http: httpx.AsyncClient | None = None,
    ) -> None:
        if not self.engine:
            raise ValueError("Set `engine` on your Worker subclass")
        self.worker_id = worker_id or f"{socket.gethostname()}-{uuid.uuid4().hex[:6]}"
        # Socket timeout must exceed the XREADGROUP block time, or idle reads time out.
        self.redis = Redis.from_url(
            redis_url, decode_responses=True, socket_timeout=60, health_check_interval=30
        )
        self.http = http or httpx.AsyncClient(base_url=api_url, timeout=30)
        self.http.headers["authorization"] = f"Bearer {token}"
        self._stopping = asyncio.Event()

    @classmethod
    def from_env(cls) -> Worker:
        """Reads BENIHIME_API_URL, BENIHIME_REDIS_URL, BENIHIME_WORKER_TOKEN, BENIHIME_WORKER_ID."""
        return cls(
            api_url=os.environ["BENIHIME_API_URL"],
            redis_url=os.environ["BENIHIME_REDIS_URL"],
            token=os.environ["BENIHIME_WORKER_TOKEN"],
            worker_id=os.environ.get("BENIHIME_WORKER_ID"),
        )

    # Override these -----------------------------------------------------------------------

    async def setup(self) -> None:
        """Load models once before taking jobs."""

    async def handle(self, job: Job, ctx: JobContext) -> dict[str, Any]:
        """Run one job and return its result (e.g. {"images": [{"url": ...}]})."""
        raise NotImplementedError

    # Runtime -------------------------------------------------------------------------------

    def stop(self) -> None:
        self._stopping.set()

    async def run(self) -> None:
        await self.setup()
        await self._ensure_group()
        heartbeat = asyncio.create_task(self._heartbeat_loop())
        log.info("worker %s ready for %s jobs", self.worker_id, self.engine)
        try:
            backoff = 1.0
            while not self._stopping.is_set():
                try:
                    await self.run_once(block_ms=5000)
                    backoff = 1.0
                except (httpx.HTTPError, RedisError) as exc:
                    # Network blips on the tunnel shouldn't kill the worker.
                    log.warning("worker loop error (%s); retrying in %.0fs", exc, backoff)
                    await asyncio.sleep(backoff)
                    backoff = min(backoff * 2, 30.0)
        finally:
            heartbeat.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await heartbeat

    async def run_once(self, block_ms: int = 5000) -> bool:
        """Take and process at most one job. Returns True if a job was processed."""
        entry = await self._next_entry(block_ms)
        if entry is None:
            return False
        message_id, fields = entry
        try:
            await self._process(fields["job_id"])
        finally:
            await self.redis.xack(queue_key(self.engine), WORKER_GROUP, message_id)
        return True

    async def _process(self, job_id: str) -> None:
        ack = await self._post(f"/internal/jobs/{job_id}/start", {"worker_id": self.worker_id})
        if ack.get("cancel") or not ack.get("job"):
            return
        data = ack["job"]
        job = Job(
            id=data["id"],
            engine=data["engine"],
            output=data["output"],
            prompt=data["prompt"],
            params=data.get("params") or {},
        )
        try:
            result = await self.handle(job, JobContext(self, job))
        except Canceled:
            log.info("job %s canceled", job.id)
            return
        except Exception as exc:
            log.exception("job %s failed", job.id)
            await self._post(
                f"/internal/jobs/{job.id}/fail", {"error": f"{type(exc).__name__}: {exc}"}
            )
            return
        await self._post(f"/internal/jobs/{job.id}/complete", {"result": result})

    async def _next_entry(self, block_ms: int) -> tuple[str, dict[str, str]] | None:
        key = queue_key(self.engine)
        # Reclaim a job a crashed worker left behind before taking new ones.
        _, claimed, *_ = await self.redis.xautoclaim(
            key, WORKER_GROUP, self.worker_id, min_idle_time=self.reclaim_after_ms, count=1
        )
        if claimed:
            return claimed[0]
        response = await self.redis.xreadgroup(
            WORKER_GROUP, self.worker_id, {key: ">"}, count=1, block=block_ms
        )
        if not response:
            return None
        _, entries = response[0]
        return entries[0] if entries else None

    async def _ensure_group(self) -> None:
        try:
            await self.redis.xgroup_create(
                queue_key(self.engine), WORKER_GROUP, id="0", mkstream=True
            )
        except Exception as exc:
            if "BUSYGROUP" not in str(exc):
                raise

    async def _heartbeat_loop(self) -> None:
        while True:
            try:
                await self.heartbeat()
            except httpx.HTTPError:
                log.warning("heartbeat failed; will retry")
            await asyncio.sleep(self.heartbeat_seconds)

    async def heartbeat(self) -> None:
        response = await self.http.post(
            "/internal/workers/heartbeat", json={"engine": self.engine, "worker_id": self.worker_id}
        )
        response.raise_for_status()

    async def _post(self, path: str, payload: dict[str, Any]) -> dict[str, Any]:
        response = await self.http.post(path, json=payload)
        response.raise_for_status()
        return response.json() if response.content else {}
