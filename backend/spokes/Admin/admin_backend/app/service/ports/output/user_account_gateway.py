from abc import ABC, abstractmethod

from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel


class UserAccountGateway(ABC):
    """인증 서버에 로그인 가능한 사용자 계정을 만듭니다."""

    @abstractmethod
    def is_configured(self) -> bool: ...

    @abstractmethod
    def create_user(self, email: str, password: str, role: str, must_change_password: bool) -> None:
        """이메일 인증 없이 바로 로그인할 수 있는 계정을 만듭니다."""

    @abstractmethod
    def list_users(self) -> list[AuthUserModel]:
        """모든 계정을 먼저 만든 순서로 가져옵니다."""
