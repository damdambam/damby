class AuthError(Exception):
    """사용자에게 그대로 보여줄 수 있는 인증 오류입니다."""


class AuthConfigError(AuthError):
    """인증 서버 설정이 빠져 있습니다."""


class AuthInputError(AuthError):
    """요청 값이 올바르지 않습니다."""


class AuthUnauthorizedError(AuthError):
    """로그인하지 않았거나 인증 서버가 승인하지 않았습니다."""


class AuthConnectionError(AuthError):
    """인증 서버에 연결할 수 없습니다."""
