import asyncio
import json
from typing import Any

from benihime_worker import Job, JobContext, Worker
from httpx import ASGITransport, AsyncClient

from app.core.config import get_settings
from app.main import app
from tests.conftest import WORKER_TOKEN

AUTH = {"authorization": f"Bearer {WORKER_TOKEN}"}


class KageTestWorker(Worker):
    """Stands in for the GPU model in tests only."""

    engine = "kage"

    def __init__(self, **kwargs: Any) -> None:
        super().__init__(
            api_url="http://test",
            redis_url=get_settings().redis_url,
            token=WORKER_TOKEN,
            worker_id="test-worker",
            http=AsyncClient(transport=ASGITransport(app=app), base_url="http://test"),
            **kwargs,
        )
        self.seen: list[str] = []

    async def handle(self, job: Job, ctx: JobContext) -> dict[str, Any]:
        self.seen.append(job.prompt)
        if job.params.get("explode"):
            raise RuntimeError("model crashed")
        await ctx.progress(0.5, "Halfway")
        return {"images": [{"url": "https://media.test/out.png"}]}


async def drain(worker: Worker) -> None:
    while await worker.run_once(block_ms=50):
        pass


def new_job(**overrides: Any) -> dict[str, Any]:
    return {"engine": "kage", "output": "Image", "prompt": "a lantern-lit alley", **overrides}


async def test_jobs_require_sign_in(client: AsyncClient) -> None:
    assert (await client.post("/jobs", json=new_job())).status_code == 401
    assert (await client.get("/jobs")).status_code == 401


async def test_internal_api_rejects_bad_token(client: AsyncClient) -> None:
    r = await client.post(
        "/internal/workers/heartbeat",
        json={"engine": "kage", "worker_id": "x"},
        headers={"authorization": "Bearer nope"},
    )
    assert r.status_code == 401


async def test_engines_report_live_workers(user_client: AsyncClient) -> None:
    before = {e["engine"]: e["online_workers"] for e in (await user_client.get("/engines")).json()}
    assert set(before) == {"kage", "guider", "kyo", "jarvis", "nexus"}
    r = await user_client.post(
        "/internal/workers/heartbeat", json={"engine": "guider", "worker_id": "g1"}, headers=AUTH
    )
    assert r.status_code == 204
    after = {e["engine"]: e["online_workers"] for e in (await user_client.get("/engines")).json()}
    assert after["guider"] == before["guider"] + 1


async def test_job_runs_end_to_end_through_worker(user_client: AsyncClient) -> None:
    created = await user_client.post("/jobs", json=new_job())
    assert created.status_code == 202
    job = created.json()
    assert job["status"] == "queued" and job["progress"] == 0

    worker = KageTestWorker()
    await drain(worker)

    done = (await user_client.get(f"/jobs/{job['id']}")).json()
    assert done["status"] == "succeeded"
    assert done["progress"] == 1
    assert done["result"] == {"images": [{"url": "https://media.test/out.png"}]}
    assert done["started_at"] and done["finished_at"]
    assert "a lantern-lit alley" in worker.seen


async def test_worker_failure_is_recorded(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job(params={"explode": True}))).json()
    await drain(KageTestWorker())
    failed = (await user_client.get(f"/jobs/{job['id']}")).json()
    assert failed["status"] == "failed"
    assert "model crashed" in failed["error"]


async def test_canceled_job_is_skipped_by_worker(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job(prompt="cancel me"))).json()
    canceled = await user_client.post(f"/jobs/{job['id']}/cancel")
    assert canceled.json()["status"] == "canceled"
    worker = KageTestWorker()
    await drain(worker)
    assert "cancel me" not in worker.seen
    assert (await user_client.get(f"/jobs/{job['id']}")).json()["status"] == "canceled"


async def test_progress_after_cancel_stops_worker(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job())).json()
    worker = KageTestWorker()

    async def handle(job_: Job, ctx: JobContext) -> dict[str, Any]:
        await user_client.post(f"/jobs/{job_.id}/cancel")
        await ctx.progress(0.3)  # the API answers "cancel"
        raise AssertionError("progress should have raised Canceled")

    worker.handle = handle  # type: ignore[method-assign]
    await drain(worker)
    assert (await user_client.get(f"/jobs/{job['id']}")).json()["status"] == "canceled"


async def test_jobs_are_private_to_their_owner(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job())).json()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as other:
        await other.post(
            "/auth/signup",
            json={"email": "other@example.com", "display_name": "O", "password": "long-enough-pw"},
        )
        assert (await other.get(f"/jobs/{job['id']}")).status_code == 404
        assert (await other.post(f"/jobs/{job['id']}/cancel")).status_code == 404
        assert job["id"] not in {j["id"] for j in (await other.get("/jobs")).json()}
    await user_client.post(f"/jobs/{job['id']}/cancel")


async def test_active_job_limit(user_client: AsyncClient) -> None:
    limit = get_settings().max_active_jobs_per_user
    ids = [(await user_client.post("/jobs", json=new_job())).json()["id"] for _ in range(limit)]
    assert (await user_client.post("/jobs", json=new_job())).status_code == 429
    for job_id in ids:
        await user_client.post(f"/jobs/{job_id}/cancel")


def parse_sse(body: str) -> list[dict[str, Any]]:
    events = []
    for block in body.split("\n\n"):
        data = [line[5:].strip() for line in block.splitlines() if line.startswith("data:")]
        if data:
            events.append(json.loads("".join(data)))
    return events


async def test_sse_streams_live_progress(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job())).json()

    stream = asyncio.create_task(user_client.get(f"/jobs/{job['id']}/events"))
    await asyncio.sleep(0.2)  # let the stream subscribe
    await drain(KageTestWorker())
    response = await asyncio.wait_for(stream, timeout=5)

    assert response.headers["content-type"].startswith("text/event-stream")
    events = parse_sse(response.text)
    statuses = [e["status"] for e in events]
    assert statuses[0] == "queued"
    assert "running" in statuses
    assert statuses[-1] == "succeeded"
    assert any(e["message"] == "Halfway" and e["progress"] == 0.5 for e in events)


async def test_sse_for_finished_job_sends_snapshot_and_closes(user_client: AsyncClient) -> None:
    job = (await user_client.post("/jobs", json=new_job())).json()
    await user_client.post(f"/jobs/{job['id']}/cancel")
    events = parse_sse((await user_client.get(f"/jobs/{job['id']}/events")).text)
    assert [e["status"] for e in events] == ["canceled"]


async def test_kage_demo_model_end_to_end(user_client: AsyncClient) -> None:
    from benihime_worker.kage import DemoKageModel, KageWorker

    model = DemoKageModel()
    model.step_seconds = 0
    worker = KageWorker(
        model=model,
        api_url="http://test",
        redis_url=get_settings().redis_url,
        token=WORKER_TOKEN,
        worker_id="kage-demo",
        http=AsyncClient(transport=ASGITransport(app=app), base_url="http://test"),
    )
    await worker.setup()
    job = (await user_client.post("/jobs", json=new_job(output="Manga page"))).json()
    await drain(worker)

    done = (await user_client.get(f"/jobs/{job['id']}")).json()
    assert done["status"] == "succeeded"
    assert done["result"]["demo"] is True
    assert done["result"]["model"] == "demo"
    image = done["result"]["images"][0]
    assert image["url"].startswith("data:image/svg+xml;base64,")
    assert (image["width"], image["height"]) == (1024, 1448)
