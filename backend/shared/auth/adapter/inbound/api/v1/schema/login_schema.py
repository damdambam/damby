from pydantic import BaseModel, Field

from backend.shared.auth.domain.constants.profile_constants import NICKNAME_MAX_LENGTH, TEAM_ROLE_MAX_LENGTH


class LoginRequest(BaseModel):
    email: str
    password: str


class PasswordRequest(BaseModel):
    # 새 비밀번호는 Supabase 최소 길이(10자) 이상입니다. Supabase 비밀번호 최대 길이는 72바이트입니다.
    password: str = Field(min_length=10, max_length=72)
    nickname: str | None = Field(default=None, max_length=NICKNAME_MAX_LENGTH)
    team_role: str | None = Field(default=None, max_length=TEAM_ROLE_MAX_LENGTH)


class ProfileRequest(BaseModel):
    nickname: str = Field(min_length=1, max_length=NICKNAME_MAX_LENGTH)
    team_role: str | None = Field(default=None, max_length=TEAM_ROLE_MAX_LENGTH)


class SessionUser(BaseModel):
    id: str
    email: str
    is_admin: bool
    is_agent: bool
    must_change_password: bool
    nickname: str | None
    team_role: str | None
