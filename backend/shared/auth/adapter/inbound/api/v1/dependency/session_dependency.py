from fastapi import Depends, HTTPException, Request

from backend.shared.auth.adapter.outbound.auth.supabase_auth_gateway import SupabaseAuthGateway
from backend.shared.auth.adapter.outbound.repository.supabase_login_repository import SupabaseLoginRepository
from backend.shared.auth.app.service.dtos.login_dto import SessionUserDto
from backend.shared.auth.app.service.exceptions.auth_exception import (
    AuthConfigError,
    AuthConnectionError,
    AuthError,
    AuthInputError,
    AuthUnauthorizedError,
)
from backend.shared.auth.app.service.ports.input.login_use_case import LoginUseCase
from backend.shared.auth.app.service.use_cases.login_interactor import LoginInteractor

COOKIE_NAME = "sb_access_token"
AUTH_ERROR_STATUS = {
    AuthInputError: 400,
    AuthUnauthorizedError: 401,
    AuthConfigError: 500,
    AuthConnectionError: 502,
}

login_use_case: LoginUseCase = LoginInteractor(SupabaseAuthGateway(), SupabaseLoginRepository())


def to_http_exception(exc: AuthError) -> HTTPException:
    """인증 오류를 같은 메시지의 HTTP 응답으로 바꿉니다."""
    return HTTPException(status_code=AUTH_ERROR_STATUS[type(exc)], detail=str(exc))


def verify_user(request: Request) -> SessionUserDto:
    try:
        return login_use_case.get_user(request.cookies.get(COOKIE_NAME))
    except AuthError as exc:
        raise to_http_exception(exc) from exc


def verify_admin_user(user: SessionUserDto = Depends(verify_user)) -> SessionUserDto:
    if not user.is_admin:
        raise HTTPException(status_code=403, detail="관리자만 사용할 수 있습니다.")
    return user


def verify_team_user(user: SessionUserDto = Depends(verify_user)) -> SessionUserDto:
    if not (user.is_admin or user.is_agent):
        raise HTTPException(status_code=403, detail="팀원만 사용할 수 있습니다.")
    return user
