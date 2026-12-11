from redis.asyncio import Redis

from app.core.config import get_settings

_redis: Redis | None = None


def get_redis() -> Redis:
    """Process-wide Redis client (connection pooled)."""
    global _redis
    if _redis is None:
        _redis = Redis.from_url(get_settings().redis_url, decode_responses=True)
    return _redis


# Key layout, kept in one place so the worker SDK can mirror it.
def queue_key(engine: str) -> str:
    return f"benihime:jobs:{engine}"


def job_channel(job_id: str) -> str:
    return f"benihime:job:{job_id}"


def worker_key(engine: str, worker_id: str) -> str:
    return f"benihime:workers:{engine}:{worker_id}"


WORKER_GROUP = "workers"
