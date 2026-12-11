import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models import Engine, JobStatus


class JobCreate(BaseModel):
    engine: Engine
    output: str = Field(min_length=1, max_length=40)
    prompt: str = Field(min_length=1, max_length=4000)
    params: dict[str, Any] = Field(default_factory=dict)

    @field_validator("prompt")
    @classmethod
    def strip_prompt(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Prompt can't be empty")
        return v

    @field_validator("params")
    @classmethod
    def small_params(cls, v: dict[str, Any]) -> dict[str, Any]:
        if len(repr(v)) > 8000:
            raise ValueError("params too large")
        return v


class JobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    engine: Engine
    output: str
    prompt: str
    params: dict[str, Any]
    status: JobStatus
    progress: float
    message: str | None
    error: str | None
    result: dict[str, Any] | None
    created_at: datetime
    started_at: datetime | None
    finished_at: datetime | None


class EngineStatus(BaseModel):
    engine: Engine
    online_workers: int


# Worker → API (internal)
class WorkerHeartbeat(BaseModel):
    engine: Engine
    worker_id: str = Field(min_length=1, max_length=80)


class WorkerStart(BaseModel):
    worker_id: str = Field(min_length=1, max_length=80)


class WorkerProgress(BaseModel):
    progress: float = Field(ge=0, le=1)
    message: str | None = Field(default=None, max_length=200)


class WorkerComplete(BaseModel):
    result: dict[str, Any]


class WorkerFail(BaseModel):
    error: str = Field(min_length=1, max_length=2000)


class WorkerAck(BaseModel):
    """Returned to workers; `cancel` tells a running worker to stop."""

    cancel: bool = False
    job: JobOut | None = None
