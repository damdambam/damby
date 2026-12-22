from pydantic import BaseModel, Field


class UserRequest(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=254)
    # 관리자가 정한 숫자 6자리 비밀번호입니다.
    password: str = Field(pattern=r"^\d{6}$")


class UserResponse(BaseModel):
    email: str
