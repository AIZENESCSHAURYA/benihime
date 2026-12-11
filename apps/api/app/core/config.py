from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration. Values come from environment variables or apps/api/.env."""

    model_config = SettingsConfigDict(env_file=".env", env_prefix="BENIHIME_", extra="ignore")

    env: str = "development"
    database_url: str = "postgresql+psycopg://benihime:benihime@localhost:5432/benihime"
    redis_url: str = "redis://localhost:6379/0"
    # The browser reaches the API through the Next.js /api proxy, so CORS stays closed by default.
    cors_origins: list[str] = []

    # Sessions
    session_cookie_name: str = "bh_session"
    session_days: int = 30
    # Secure cookies need HTTPS; on by default outside development.
    cookie_secure: bool | None = None

    # Jobs and GPU workers
    # Shared secret GPU workers send as "Authorization: Bearer <token>". Unset = internal API off.
    worker_token: str | None = None
    max_active_jobs_per_user: int = 4
    worker_heartbeat_seconds: int = 30

    @field_validator("database_url")
    @classmethod
    def use_psycopg_driver(cls, v: str) -> str:
        """Accept the plain postgres:// URLs that hosted providers (Neon, Render) hand out."""
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v.removeprefix(prefix)
        return v

    @property
    def secure_cookies(self) -> bool:
        return self.cookie_secure if self.cookie_secure is not None else self.env != "development"


@lru_cache
def get_settings() -> Settings:
    return Settings()
