from dataclasses import dataclass


@dataclass
class LoginDto:
    email: str
    password: str


@dataclass
class PasswordDto:
    password: str
    nickname: str | None = None
    team_role: str | None = None


@dataclass
class ProfileDto:
    nickname: str
    team_role: str | None = None


@dataclass
class SessionUserDto:
    id: str
    email: str
    is_admin: bool
    is_agent: bool
    must_change_password: bool
    nickname: str | None = None
    team_role: str | None = None


@dataclass
class SessionDto:
    access_token: str
    expires_in: int
    user: SessionUserDto
