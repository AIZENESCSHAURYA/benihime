from datetime import UTC, datetime, timedelta

from fastapi import Request, Response
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import hash_token, new_session_token
from app.core.config import get_settings
from app.models import User, UserSession

# Extend a session at most once a day, so reads don't write on every request.
REFRESH_AFTER = timedelta(days=1)


async def create_session(
    db: AsyncSession, user: User, request: Request, response: Response
) -> None:
    settings = get_settings()
    token, session_id = new_session_token()
    now = datetime.now(UTC)
    db.add(
        UserSession(
            id=session_id,
            user_id=user.id,
            created_at=now,
            last_seen_at=now,
            expires_at=now + timedelta(days=settings.session_days),
            user_agent=(request.headers.get("user-agent") or "")[:512] or None,
        )
    )
    await db.commit()
    set_session_cookie(response, token)


def set_session_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    response.set_cookie(
        settings.session_cookie_name,
        token,
        max_age=settings.session_days * 86400,
        httponly=True,
        secure=settings.secure_cookies,
        samesite="lax",
        path="/",
    )


def clear_session_cookie(response: Response) -> None:
    settings = get_settings()
    response.delete_cookie(
        settings.session_cookie_name,
        path="/",
        httponly=True,
        secure=settings.secure_cookies,
        samesite="lax",
    )


async def user_from_token(db: AsyncSession, token: str | None) -> User | None:
    if not token:
        return None
    session = await db.get(UserSession, hash_token(token))
    now = datetime.now(UTC)
    if session is None:
        return None
    if session.expires_at <= now:
        await db.delete(session)
        await db.commit()
        return None
    if now - session.last_seen_at > REFRESH_AFTER:
        session.last_seen_at = now
        session.expires_at = now + timedelta(days=get_settings().session_days)
        await db.commit()
    return await db.get(User, session.user_id)


async def delete_session(db: AsyncSession, token: str | None) -> None:
    if token:
        await db.execute(delete(UserSession).where(UserSession.id == hash_token(token)))
        await db.commit()


async def find_user_by_email(db: AsyncSession, email: str) -> User | None:
    return await db.scalar(select(User).where(User.email == email.lower()))
