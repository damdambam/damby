from dataclasses import dataclass


@dataclass
class AuthUserModel:
    """인증 서버가 확인한 사용자."""

    email: str
