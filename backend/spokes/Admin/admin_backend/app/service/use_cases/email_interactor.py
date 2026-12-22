import html
from pathlib import Path

from backend.spokes.Admin.admin_backend.app.service.dtos.email_dto import EmailAttachmentDto, EmailDto, EmailResultDto
from backend.spokes.Admin.admin_backend.app.service.exceptions.email_exception import EmailConfigError, EmailInputError
from backend.spokes.Admin.admin_backend.app.service.ports.input.email_use_case import EmailUseCase
from backend.spokes.Admin.admin_backend.app.service.ports.output.email_sender import EmailSender
from backend.spokes.Admin.admin_backend.domain.entities.email_model import EmailAttachmentModel, EmailMessageModel

# Resend는 base64 인코딩 후 40MB까지 받으므로 원본 기준으로 여유 있게 제한합니다.
EMAIL_MAX_ATTACHMENTS = 10
EMAIL_MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024


class EmailInteractor(EmailUseCase):
    def __init__(self, sender: EmailSender):
        self.sender = sender

    def send(self, data: EmailDto) -> EmailResultDto:
        if not self.sender.is_configured():
            raise EmailConfigError("Resend 설정이 누락되었습니다.")
        attachments = self._read_attachments(data.attachments)

        # 관리자가 입력한 일반 텍스트를 HTML로 이스케이프하고 줄바꿈만 살립니다.
        body = "<br>".join(html.escape(line) for line in data.message.splitlines())
        message = EmailMessageModel(
            to=data.to.strip(),
            subject=data.subject.strip(),
            html=f"<p>{body}</p>",
            attachments=attachments,
        )
        return EmailResultDto(id=self.sender.send(message))

    def _read_attachments(self, files: list[EmailAttachmentDto]) -> list[EmailAttachmentModel]:
        """첨부 파일을 용량 제한까지만 읽어 파일명과 내용으로 바꿉니다."""
        if len(files) > EMAIL_MAX_ATTACHMENTS:
            raise EmailInputError(f"첨부 파일은 {EMAIL_MAX_ATTACHMENTS}개까지 보낼 수 있습니다.")

        attachments = []
        total = 0
        for file in files:
            content = file.stream.read(EMAIL_MAX_ATTACHMENT_BYTES + 1 - total)
            total += len(content)
            if total > EMAIL_MAX_ATTACHMENT_BYTES:
                raise EmailInputError("첨부 파일은 모두 합쳐 25MB까지 보낼 수 있습니다.")
            if not content:
                raise EmailInputError(f"빈 파일은 첨부할 수 없습니다: {file.filename}")
            attachments.append(EmailAttachmentModel(filename=Path(file.filename or "attachment").name, content=content))
        return attachments
