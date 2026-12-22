from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class PasswordRequest(BaseModel):
    # 새 비밀번호는 Supabase 최소 길이(10자) 이상입니다. Supabase 비밀번호 최대 길이는 72바이트입니다.
    password: str = Field(min_length=10, max_length=72)


class SessionUser(BaseModel):
    email: str
    is_admin: bool
    is_agent: bool
    must_change_password: bool
