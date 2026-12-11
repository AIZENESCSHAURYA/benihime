from fastapi import APIRouter, HTTPException, Request, Response, status
from sqlalchemy.exc import IntegrityError

from app.auth.deps import DB, CurrentUser
from app.auth.schemas import LoginIn, SignupIn, UserOut
from app.auth.security import DUMMY_HASH, hash_password, verify_password
from app.auth.service import (
    clear_session_cookie,
    create_session,
    delete_session,
    find_user_by_email,
)
from app.core.config import get_settings
from app.models import User

router = APIRouter(prefix="/auth", tags=["auth"])

INVALID_LOGIN = "Email or password is incorrect"


@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(body: SignupIn, request: Request, response: Response, db: DB) -> UserOut:
    user = User(
        email=body.email.lower(),
        display_name=body.display_name,
        password_hash=hash_password(body.password),
    )
    db.add(user)
    try:
        await db.flush()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(
            status.HTTP_409_CONFLICT, "An account with this email already exists"
        ) from None
    await create_session(db, user, request, response)
    await db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/login")
async def login(body: LoginIn, request: Request, response: Response, db: DB) -> UserOut:
    user = await find_user_by_email(db, body.email)
    if user is None:
        verify_password(body.password, DUMMY_HASH)  # same work either way
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_LOGIN)
    valid, new_hash = verify_password(body.password, user.password_hash)
    if not valid:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_LOGIN)
    if new_hash:
        user.password_hash = new_hash
    await create_session(db, user, request, response)
    return UserOut.model_validate(user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(request: Request, response: Response, db: DB) -> None:
    await delete_session(db, request.cookies.get(get_settings().session_cookie_name))
    clear_session_cookie(response)


@router.get("/me")
async def me(user: CurrentUser) -> UserOut:
    return UserOut.model_validate(user)
