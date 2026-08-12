import time
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.api.dependencies import ACCESS_TOKEN_COOKIE, get_current_user
from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.db.session import get_db
from app.models.user import User
from app.repositories.user import UserRepository
from app.schemas.auth import LoginRequest
from app.schemas.user import UserRead

router = APIRouter()

_LOGIN_MAX_ATTEMPTS = 5
_LOGIN_WINDOW_SECONDS = 300
_failed_attempts: dict[str, list[float]] = defaultdict(list)


def _register_failed_attempt(key: str) -> None:
    now = time.monotonic()
    recent = [t for t in _failed_attempts[key] if now - t < _LOGIN_WINDOW_SECONDS]
    recent.append(now)
    _failed_attempts[key] = recent


def _is_rate_limited(key: str) -> bool:
    now = time.monotonic()
    recent = [t for t in _failed_attempts[key] if now - t < _LOGIN_WINDOW_SECONDS]
    _failed_attempts[key] = recent
    return len(recent) >= _LOGIN_MAX_ATTEMPTS


@router.post("/login", response_model=UserRead)
def login(
    data: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)
) -> User:
    client_host = request.client.host if request.client else "unknown"
    key = f"{client_host}:{data.email}"
    if _is_rate_limited(key):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Слишком много попыток входа, попробуйте позже",
        )
    user = UserRepository(db).get_by_email(data.email)
    if not user or not user.is_active or not verify_password(data.password, user.hashed_password):
        _register_failed_attempt(key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Неверный email или пароль"
        )
    response.set_cookie(
        key=ACCESS_TOKEN_COOKIE,
        value=create_access_token(str(user.id)),
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
    )
    return user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response) -> None:
    response.delete_cookie(key=ACCESS_TOKEN_COOKIE, path="/")


@router.get("/me", response_model=UserRead)
def me(user: User = Depends(get_current_user)) -> User:
    return user
