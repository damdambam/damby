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
