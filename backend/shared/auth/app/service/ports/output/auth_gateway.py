from abc import ABC, abstractmethod

from backend.shared.auth.domain.entities.auth_session_model import AuthSessionModel
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel


class AuthGateway(ABC):
    """외부 인증 서버와 주고받습니다."""

    @abstractmethod
    def is_configured(self) -> bool: ...

    @abstractmethod
    def fetch_user(self, access_token: str) -> AuthUserModel | None:
        """세션이 유효하지 않으면 None을 반환합니다."""

    @abstractmethod
    def sign_in_with_password(self, email: str, password: str) -> AuthSessionModel: ...

    @abstractmethod
    def authorize_url(self, code_verifier: str) -> str: ...

    @abstractmethod
    def exchange_code(self, code: str, code_verifier: str) -> AuthSessionModel | None:
        """승인받지 못하면 None을 반환합니다."""

    @abstractmethod
    def sign_out(self, access_token: str) -> None: ...

    @abstractmethod
    def can_manage_users(self) -> bool:
        """사용자 상태(app_metadata)를 바꿀 관리자 키가 있는지 확인합니다."""

    @abstractmethod
    def update_password(self, access_token: str, password: str, profile: dict[str, str]) -> None:
        """비밀번호와 프로필(user_metadata)을 한 번에 저장합니다."""

    @abstractmethod
    def update_profile(self, access_token: str, profile: dict[str, str | None]) -> AuthUserModel:
        """프로필(user_metadata)을 저장합니다. 값이 None인 항목은 지웁니다."""

    @abstractmethod
    def clear_password_change(self, user_id: str, role: str | None) -> None:
        """초기 비밀번호 변경 필요 표시를 지웁니다."""

    @abstractmethod
    def save_online_until(self, user_id: str, online_until: int | None) -> None:
        """로그인 세션이 끝나는 시각을 저장합니다. None이면 지웁니다."""
