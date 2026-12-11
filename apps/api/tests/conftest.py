"""Test setup: runs against a real Postgres database (`benihime_test` by default).

Locally, `docker compose up -d` provides it; CI uses a Postgres service container.
"""

import os
from collections.abc import AsyncIterator

import psycopg
import pytest
from httpx import ASGITransport, AsyncClient

TEST_DB_URL = os.environ.setdefault(
    "BENIHIME_DATABASE_URL",
    "postgresql+psycopg://benihime:benihime@localhost:5432/benihime_test",
)
os.environ.setdefault("BENIHIME_ENV", "test")
os.environ.setdefault("BENIHIME_COOKIE_SECURE", "false")
os.environ.setdefault("BENIHIME_REDIS_URL", "redis://localhost:6379/15")
os.environ.setdefault("BENIHIME_WORKER_TOKEN", "test-worker-token")
WORKER_TOKEN = os.environ["BENIHIME_WORKER_TOKEN"]


def _ensure_database() -> None:
    url = TEST_DB_URL.replace("postgresql+psycopg://", "postgresql://")
    base, name = url.rsplit("/", 1)
    with psycopg.connect(f"{base}/postgres", autocommit=True) as conn:
        exists = conn.execute("select 1 from pg_database where datname = %s", (name,)).fetchone()
        if not exists:
            conn.execute(f'create database "{name}"')


_ensure_database()

import app.models  # noqa: E402, F401
from app.core.db import Base, engine  # noqa: E402
from app.core.redis import get_redis  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
async def _schema() -> AsyncIterator[None]:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    await get_redis().flushdb()
    yield
    await engine.dispose()


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c


@pytest.fixture
async def user_client(client: AsyncClient) -> AsyncClient:
    """A client signed in as a fresh user."""
    import uuid

    r = await client.post(
        "/auth/signup",
        json={
            "email": f"u-{uuid.uuid4().hex[:10]}@example.com",
            "display_name": "Tester",
            "password": "long-enough-password",
        },
    )
    assert r.status_code == 201
    return client
