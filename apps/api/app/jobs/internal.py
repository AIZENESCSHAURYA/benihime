"""Internal API for GPU workers. Never exposed to browsers: the web proxy only forwards
/api/*, and these routes require the shared worker token."""

import secrets
import uuid
from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.db import get_db
from app.core.redis import get_redis, worker_key
from app.jobs.schemas import (
    JobOut,
    WorkerAck,
    WorkerComplete,
    WorkerFail,
    WorkerHeartbeat,
    WorkerProgress,
    WorkerStart,
)
from app.jobs.service import publish
from app.models import Job, JobStatus
from app.models.job import TERMINAL


async def require_worker(authorization: Annotated[str | None, Header()] = None) -> None:
    expected = get_settings().worker_token
    if not expected:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Worker API is not configured")
    provided = (authorization or "").removeprefix("Bearer ").strip()
    if not secrets.compare_digest(provided.encode(), expected.encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid worker token")


router = APIRouter(prefix="/internal", tags=["internal"], dependencies=[Depends(require_worker)])
DB = Annotated[AsyncSession, Depends(get_db)]


async def _job(db: AsyncSession, job_id: uuid.UUID) -> Job:
    job = await db.get(Job, job_id, with_for_update=True)
    if job is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Job not found")
    return job


@router.post("/workers/heartbeat", status_code=status.HTTP_204_NO_CONTENT)
async def heartbeat(body: WorkerHeartbeat) -> None:
    ttl = get_settings().worker_heartbeat_seconds
    await get_redis().set(worker_key(body.engine, body.worker_id), "1", ex=ttl)


@router.post("/jobs/{job_id}/start")
async def start(job_id: uuid.UUID, body: WorkerStart, db: DB) -> WorkerAck:
    job = await _job(db, job_id)
    if job.status != JobStatus.queued:
        # Canceled before a worker picked it up, or already claimed: skip it.
        return WorkerAck(cancel=True, job=JobOut.model_validate(job))
    job.status = JobStatus.running
    job.worker_id = body.worker_id
    job.started_at = datetime.now(UTC)
    job.message = "Started"
    await db.commit()
    await publish(job)
    return WorkerAck(job=JobOut.model_validate(job))


@router.post("/jobs/{job_id}/progress")
async def progress(job_id: uuid.UUID, body: WorkerProgress, db: DB) -> WorkerAck:
    job = await _job(db, job_id)
    if job.status != JobStatus.running:
        return WorkerAck(cancel=True)
    job.progress = body.progress
    if body.message is not None:
        job.message = body.message
    await db.commit()
    await publish(job)
    return WorkerAck()


async def _finish(db: AsyncSession, job: Job) -> WorkerAck:
    job.finished_at = datetime.now(UTC)
    await db.commit()
    await publish(job)
    return WorkerAck()


@router.post("/jobs/{job_id}/complete")
async def complete(job_id: uuid.UUID, body: WorkerComplete, db: DB) -> WorkerAck:
    job = await _job(db, job_id)
    if job.status in TERMINAL:
        return WorkerAck(cancel=job.status == JobStatus.canceled)
    job.status = JobStatus.succeeded
    job.progress = 1.0
    job.result = body.result
    job.message = "Done"
    return await _finish(db, job)


@router.post("/jobs/{job_id}/fail")
async def fail(job_id: uuid.UUID, body: WorkerFail, db: DB) -> WorkerAck:
    job = await _job(db, job_id)
    if job.status in TERMINAL:
        return WorkerAck(cancel=job.status == JobStatus.canceled)
    job.status = JobStatus.failed
    job.error = body.error
    job.message = "Failed"
    return await _finish(db, job)
