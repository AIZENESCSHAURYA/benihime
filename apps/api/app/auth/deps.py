from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.service import user_from_token
from app.core.config import get_settings
from app.core.db import get_db
from app.models import User

DB = Annotated[AsyncSession, Depends(get_db)]


async def current_user(request: Request, db: DB) -> User:
    """Server-side authorization entry point: every protected route depends on this."""
    token = request.cookies.get(get_settings().session_cookie_name)
    user = await user_from_token(db, token)
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not signed in")
    return user


CurrentUser = Annotated[User, Depends(current_user)]
