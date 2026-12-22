from dataclasses import dataclass

from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel


@dataclass
class AuthSessionModel:
    """인증 서버가 승인한 로그인 세션."""

    access_token: str
    expires_in: int
    user: AuthUserModel
