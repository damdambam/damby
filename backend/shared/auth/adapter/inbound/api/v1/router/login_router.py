import os
import secrets

from fastapi import APIRouter, Depends, Request, Response
from fastapi.responses import RedirectResponse

from backend.shared.auth.adapter.inbound.api.v1.dependency.session_dependency import (
    COOKIE_NAME,
    login_use_case,
    to_http_exception,
    verify_user,
)
from backend.shared.auth.adapter.inbound.api.v1.schema.login_schema import (
    LoginRequest,
    PasswordRequest,
    ProfileRequest,
    SessionUser,
)
from backend.shared.auth.app.service.dtos.login_dto import LoginDto, PasswordDto, ProfileDto, SessionUserDto
from backend.shared.auth.app.service.exceptions.auth_exception import AuthError

# 배포(https) 환경에서만 true로 설정합니다. 로컬 http에서는 Secure 쿠키가 저장되지 않습니다.
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "").lower() == "true"
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")
VERIFIER_COOKIE_NAME = "oauth_code_verifier"

router = APIRouter()


def _set_session_cookie(response: Response, access_token: str, expires_in: int) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/",
        max_age=expires_in,
    )


@router.post("/login", response_model=SessionUser)
def login(data: LoginRequest, response: Response):
    try:
        session = login_use_case.login(LoginDto(**data.model_dump()))
    except AuthError as exc:
        raise to_http_exception(exc) from exc
    _set_session_cookie(response, session.access_token, session.expires_in)
    return session.user


@router.get("/auth/google")
def google_login():
    # PKCE: 로그인을 시작한 브라우저만 콜백을 완료할 수 있도록 검증값을 쿠키에 보관합니다.
    code_verifier = secrets.token_urlsafe(64)
    try:
        authorize_url = login_use_case.google_authorize_url(code_verifier)
    except AuthError as exc:
        raise to_http_exception(exc) from exc
    response = RedirectResponse(authorize_url, status_code=302)
    response.set_cookie(
        key=VERIFIER_COOKIE_NAME,
        value=code_verifier,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/auth",
        max_age=600,
    )
    return response


@router.get("/auth/callback")
def google_callback(request: Request, code: str = ""):
    try:
        session = login_use_case.exchange_oauth_code(code, request.cookies.get(VERIFIER_COOKIE_NAME, ""))
    except AuthError as exc:
        raise to_http_exception(exc) from exc
    if session:
        if session.user.must_change_password:
            landing_path = "/account/password"
        else:
            landing_path = "/admin" if session.user.is_admin or session.user.is_agent else "/chat"
        response = RedirectResponse(f"{FRONTEND_URL}{landing_path}", status_code=302)
        _set_session_cookie(response, session.access_token, session.expires_in)
    else:
        response = RedirectResponse(f"{FRONTEND_URL}/login?error=google", status_code=302)
    response.delete_cookie(
        key=VERIFIER_COOKIE_NAME, path="/auth", secure=COOKIE_SECURE, httponly=True, samesite="lax"
    )
    return response


@router.get("/me", response_model=SessionUser)
def me(user: SessionUserDto = Depends(verify_user)):
    return user


@router.post("/me/password", response_model=SessionUser)
def change_password(data: PasswordRequest, request: Request):
    try:
        return login_use_case.change_password(request.cookies.get(COOKIE_NAME), PasswordDto(**data.model_dump()))
    except AuthError as exc:
        raise to_http_exception(exc) from exc


@router.post("/me/profile", response_model=SessionUser)
def update_profile(data: ProfileRequest, request: Request):
    try:
        return login_use_case.update_profile(request.cookies.get(COOKIE_NAME), ProfileDto(**data.model_dump()))
    except AuthError as exc:
        raise to_http_exception(exc) from exc


@router.post("/logout")
def logout(request: Request, response: Response):
    login_use_case.logout(request.cookies.get(COOKIE_NAME))
    response.delete_cookie(key=COOKIE_NAME, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")
    return {"ok": True}
