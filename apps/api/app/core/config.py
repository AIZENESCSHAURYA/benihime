from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration. Values come from environment variables or apps/api/.env."""

    model_config = SettingsConfigDict(env_file=".env", env_prefix="BENIHIME_", extra="ignore")

    env: str = "development"
    database_url: str = "postgresql+psycopg://benihime:benihime@localhost:5432/benihime"
    redis_url: str = "redis://localhost:6379/0"
    # The browser reaches the API through the Next.js /api proxy, so CORS stays closed by default.
    cors_origins: list[str] = []


@lru_cache
def get_settings() -> Settings:
    return Settings()
