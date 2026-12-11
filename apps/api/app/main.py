from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health
from app.auth.router import router as auth_router
from app.core.config import get_settings
from app.jobs import internal as jobs_internal
from app.jobs.router import router as jobs_router

settings = get_settings()

app = FastAPI(
    title="Benihime API",
    version="0.1.0",
    description="Auth, projects, assets, jobs and engine orchestration for Benihime.",
)

if settings.cors_origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(health.router)
app.include_router(auth_router)
app.include_router(jobs_router)
app.include_router(jobs_internal.router)
