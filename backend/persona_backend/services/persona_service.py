from models.persona_model import SajuRequest, SajuResponse

ZODIACS = [
    "원숭이띠",
    "닭띠",
    "개띠",
    "돼지띠",
    "쥐띠",
    "소띠",
    "호랑이띠",
    "토끼띠",
    "용띠",
    "뱀띠",
    "말띠",
    "양띠",
]

ELEMENTS = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"]


class PersonaService:
    def __init__(self):
        pass

    def get_saju(self, request: SajuRequest) -> SajuResponse:
        birth_date = request.birth_date
        zodiac = ZODIACS[birth_date.year % 12]
        element = ELEMENTS[(birth_date.year + birth_date.month + birth_date.day) % len(ELEMENTS)]

        return SajuResponse(
            name=request.name,
            birth_date=birth_date,
            zodiac=zodiac,
            element=element,
            summary=(
                f"{request.name}님은 {zodiac}이며 {element}의 기운이 조화롭게 흐르는 사주입니다. "
                "계획한 일을 차분히 실행하면 좋은 결실을 얻을 수 있습니다."
            ),
        )
