from abc import ABC, abstractmethod

from backend.spokes.Admin.admin_backend.app.service.dtos.email_dto import EmailDto, EmailResultDto


class EmailUseCase(ABC):
    """관리자가 작성한 이메일을 첨부 파일과 함께 보냅니다."""

    @abstractmethod
    def send(self, data: EmailDto) -> EmailResultDto: ...
