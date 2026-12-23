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
    # 전체 팀원 중 들어온 순서(0부터)입니다. 접속한 사람이 바뀌어도 자리가 그대로입니다.
    seat_number: int


class AddressResponse(BaseModel):
    email: str
    name: str | None
    team: str | None
    role: str | None
    is_registered: bool
