from dataclasses import dataclass
from typing import BinaryIO


@dataclass
class EmailAttachmentDto:
    filename: str | None
    # 용량 제한까지만 읽도록 파일 내용 대신 스트림을 넘깁니다.
    stream: BinaryIO


@dataclass
class EmailDto:
    to: str
    subject: str
    message: str
    attachments: list[EmailAttachmentDto]


@dataclass
class EmailResultDto:
    id: str
