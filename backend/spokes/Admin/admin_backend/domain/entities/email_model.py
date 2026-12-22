from dataclasses import dataclass


@dataclass
class EmailAttachmentModel:
    """보낼 첨부 파일 하나."""

    filename: str
    content: bytes


@dataclass
class EmailMessageModel:
    """보낼 이메일 한 통."""

    to: str
    subject: str
    html: str
    attachments: list[EmailAttachmentModel]
