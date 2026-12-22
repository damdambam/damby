from backend.spokes.Guest.persona_backend.app.service.dtos.persona_dto import SajuDto, SajuQueryDto
from backend.spokes.Guest.persona_backend.app.service.ports.input.persona_use_case import PersonaUseCase
from backend.spokes.Guest.persona_backend.domain.constants.saju_constants import ELEMENTS, ZODIACS


class PersonaInteractor(PersonaUseCase):
    def __init__(self):
        pass

    def get_saju(self, query: SajuQueryDto) -> SajuDto:
        birth_date = query.birth_date
        zodiac = ZODIACS[birth_date.year % 12]
        element = ELEMENTS[(birth_date.year + birth_date.month + birth_date.day) % len(ELEMENTS)]

        return SajuDto(
            name=query.name,
            birth_date=birth_date,
            zodiac=zodiac,
            element=element,
            summary=(
                f"{query.name}님은 {zodiac}이며 {element}의 기운이 조화롭게 흐르는 사주입니다. "
                "계획한 일을 차분히 실행하면 좋은 결실을 얻을 수 있습니다."
            ),
        )
