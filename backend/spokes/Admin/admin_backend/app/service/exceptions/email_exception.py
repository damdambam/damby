class EmailError(Exception):
    """사용자에게 그대로 보여줄 수 있는 이메일 전송 오류입니다."""


class EmailConfigError(EmailError):
    """메일 발송 서비스 설정이 빠져 있습니다."""


class EmailInputError(EmailError):
    """첨부 파일 등 요청 값이 올바르지 않습니다."""


class EmailRejectedError(EmailError):
    """메일 발송 서비스가 전송을 거부했습니다."""


class EmailConnectionError(EmailError):
    """메일 발송 서비스에 연결할 수 없습니다."""
