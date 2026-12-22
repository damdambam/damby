from abc import ABC, abstractmethod

from backend.spokes.Admin.admin_backend.domain.entities.email_model import EmailMessageModel


class EmailSender(ABC):
    """메일 발송 서비스로 이메일을 보냅니다."""

    @abstractmethod
    def is_configured(self) -> bool: ...

    @abstractmethod
    def send(self, message: EmailMessageModel) -> str:
        """발송 서비스가 붙인 이메일 ID를 반환합니다."""
