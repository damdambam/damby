from abc import ABC, abstractmethod

from backend.spokes.Admin.admin_backend.app.service.dtos.user_dto import AddressDto, TeamMemberDto, UserDto, UserResultDto


class UserUseCase(ABC):
    """관리자가 Persona Management 사용자를 만들어 메일로 초대하고, 로그인해 있는 팀원을 조회합니다."""

    @abstractmethod
    def create(self, data: UserDto) -> UserResultDto: ...

    @abstractmethod
    def list_team_members(self) -> list[TeamMemberDto]: ...

    @abstractmethod
    def list_addresses(self) -> list[AddressDto]: ...
