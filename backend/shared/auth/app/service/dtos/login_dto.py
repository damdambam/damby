from dataclasses import dataclass


@dataclass
class LoginDto:
    email: str
    password: str


@dataclass
class SessionUserDto:
    email: str
    is_admin: bool


@dataclass
class SessionDto:
    access_token: str
    expires_in: int
    user: SessionUserDto
