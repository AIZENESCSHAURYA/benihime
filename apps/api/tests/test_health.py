from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_openapi_lists_health() -> None:
    assert "/health" in client.get("/openapi.json").json()["paths"]


def test_hosted_postgres_urls_use_psycopg() -> None:
    from app.core.config import Settings

    for url in ("postgres://u:p@h/db?sslmode=require", "postgresql://u:p@h/db"):
        assert Settings(database_url=url).database_url.startswith("postgresql+psycopg://")
