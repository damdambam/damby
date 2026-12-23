from pydantic import BaseModel, Field


class UserRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=254)
    # 관리자가 정한 숫자 10자리 비밀번호입니다. Supabase 최소 길이가 10자입니다.
    password: str = Field(pattern=r"^\d{10}$")


class UserResponse(BaseModel):
    email: str


class TeamMemberResponse(BaseModel):
    id: str
    name: str
    team_role: str | None
