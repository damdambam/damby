class UserError(Exception):
    """사용자에게 그대로 보여줄 수 있는 사용자 생성 오류입니다."""


class UserConfigError(UserError):
    """Supabase 관리자 키 또는 메일 발송 설정이 빠져 있습니다."""


class UserConflictError(UserError):
    """이미 등록된 이메일입니다."""


class UserRejectedError(UserError):
    """Supabase가 계정 생성을 거부했습니다."""


class UserConnectionError(UserError):
    """Supabase 인증 서버에 연결할 수 없습니다."""


class UserMailError(UserError):
    """계정은 만들었지만 안내 메일을 보내지 못했습니다."""
