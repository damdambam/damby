from abc import ABC, abstractmethod

from backend.spokes.Admin.admin_backend.app.service.dtos.user_dto import UserDto, UserResultDto


class UserUseCase(ABC):
    """관리자가 Agent Office 사용자를 만들고 비밀번호를 메일로 보냅니다."""

    @abstractmethod
    def create(self, data: UserDto) -> UserResultDto: ...
