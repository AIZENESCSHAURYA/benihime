import uuid

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.redis import WORKER_GROUP, get_redis, job_channel, queue_key, worker_key
from app.jobs.schemas import JobOut
from app.models import Engine, Job
from app.models.job import TERMINAL


class TooManyActiveJobs(Exception):
    pass


async def ensure_group(engine: Engine) -> None:
    redis = get_redis()
    try:
        await redis.xgroup_create(queue_key(engine), WORKER_GROUP, id="0", mkstream=True)
    except Exception as exc:  # BUSYGROUP: already exists
        if "BUSYGROUP" not in str(exc):
            raise


async def enqueue(db: AsyncSession, job: Job) -> None:
    settings = get_settings()
    active = await db.scalar(
        select(func.count())
        .select_from(Job)
        .where(Job.user_id == job.user_id, Job.status.not_in(list(TERMINAL)))
    )
    if (active or 0) >= settings.max_active_jobs_per_user:
        raise TooManyActiveJobs
    db.add(job)
    await db.commit()
    await db.refresh(job)
    await ensure_group(job.engine)
    await get_redis().xadd(queue_key(job.engine), {"job_id": str(job.id)})


async def publish(job: Job) -> None:
    """Push the job's current state to anyone streaming it over SSE."""
    payload = JobOut.model_validate(job).model_dump_json()
    await get_redis().publish(job_channel(str(job.id)), payload)


async def online_workers(engine: Engine) -> int:
    count = 0
    async for _ in get_redis().scan_iter(match=worker_key(engine, "*"), count=100):
        count += 1
    return count


async def get_owned_job(db: AsyncSession, job_id: uuid.UUID, user_id: uuid.UUID) -> Job | None:
    job = await db.get(Job, job_id)
    return job if job is not None and job.user_id == user_id else None
