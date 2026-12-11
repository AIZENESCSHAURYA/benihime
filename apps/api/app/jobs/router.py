import uuid
from collections.abc import AsyncIterator
from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException, Query, Request, status
from fastapi.sse import EventSourceResponse, ServerSentEvent
from sqlalchemy import select

from app.auth.deps import DB, CurrentUser
from app.core.db import SessionLocal
from app.core.redis import get_redis, job_channel
from app.jobs.schemas import EngineStatus, JobCreate, JobOut
from app.jobs.service import TooManyActiveJobs, enqueue, get_owned_job, online_workers, publish
from app.models import Engine, Job, JobStatus
from app.models.job import TERMINAL

router = APIRouter(tags=["jobs"])

KEEPALIVE_SECONDS = 15


@router.get("/engines")
async def engines(_: CurrentUser) -> list[EngineStatus]:
    """Which engines have a live GPU worker right now (from worker heartbeats)."""
    return [EngineStatus(engine=e, online_workers=await online_workers(e)) for e in Engine]


@router.post("/jobs", status_code=status.HTTP_202_ACCEPTED)
async def create_job(body: JobCreate, user: CurrentUser, db: DB) -> JobOut:
    job = Job(
        user_id=user.id,
        engine=body.engine,
        output=body.output,
        prompt=body.prompt,
        params=body.params,
        status=JobStatus.queued,
        progress=0.0,
    )
    try:
        await enqueue(db, job)
    except TooManyActiveJobs:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "You have too many jobs running. Wait for one to finish or cancel it.",
        ) from None
    return JobOut.model_validate(job)


@router.get("/jobs")
async def list_jobs(
    user: CurrentUser,
    db: DB,
    engine: Engine | None = None,
    limit: int = Query(default=20, ge=1, le=100),
) -> list[JobOut]:
    query = select(Job).where(Job.user_id == user.id).order_by(Job.created_at.desc()).limit(limit)
    if engine is not None:
        query = query.where(Job.engine == engine)
    return [JobOut.model_validate(j) for j in (await db.scalars(query)).all()]


@router.get("/jobs/{job_id}")
async def get_job(job_id: uuid.UUID, user: CurrentUser, db: DB) -> JobOut:
    job = await get_owned_job(db, job_id, user.id)
    if job is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found")
    return JobOut.model_validate(job)


@router.post("/jobs/{job_id}/cancel")
async def cancel_job(job_id: uuid.UUID, user: CurrentUser, db: DB) -> JobOut:
    job = await get_owned_job(db, job_id, user.id)
    if job is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found")
    if job.status not in TERMINAL:
        job.status = JobStatus.canceled
        job.finished_at = datetime.now(UTC)
        job.message = "Canceled"
        await db.commit()
        await publish(job)
    return JobOut.model_validate(job)


@router.get("/jobs/{job_id}/events", response_class=EventSourceResponse)
async def job_events(
    job_id: uuid.UUID, request: Request, user: CurrentUser, db: DB
) -> AsyncIterator[ServerSentEvent]:
    """Live job state over Server-Sent Events. Sends a snapshot, then every change."""
    job = await get_owned_job(db, job_id, user.id)
    if job is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found")
    await db.close()  # don't hold a DB connection for the life of the stream

    pubsub = get_redis().pubsub()
    await pubsub.subscribe(job_channel(str(job_id)))
    try:
        # Snapshot after subscribing, so no update can slip between the two.
        async with SessionLocal() as fresh:
            snapshot = JobOut.model_validate(await fresh.get(Job, job_id))
        yield ServerSentEvent(event="job", data=snapshot.model_dump(mode="json"))
        if snapshot.status in TERMINAL:
            return

        while not await request.is_disconnected():
            message = await pubsub.get_message(
                ignore_subscribe_messages=True, timeout=KEEPALIVE_SECONDS
            )
            if message is None:
                yield ServerSentEvent(comment="keepalive")
                continue
            update = JobOut.model_validate_json(message["data"])
            yield ServerSentEvent(event="job", data=update.model_dump(mode="json"))
            if update.status in TERMINAL:
                return
    finally:
        await pubsub.unsubscribe()
        await pubsub.aclose()
