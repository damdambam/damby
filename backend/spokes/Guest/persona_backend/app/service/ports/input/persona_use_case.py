from abc import ABC, abstractmethod

from backend.spokes.Guest.persona_backend.app.service.dtos.persona_dto import SajuDto, SajuQueryDto


class PersonaUseCase(ABC):
    """이름과 생년월일로 사주 정보를 만듭니다."""

    @abstractmethod
    def get_saju(self, query: SajuQueryDto) -> SajuDto: ...
