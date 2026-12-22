import re

from backend.spokes.Workspace.chat_backend.app.service.dtos.chat_dto import ChatDto
from backend.spokes.Workspace.chat_backend.app.service.ports.input.chat_use_case import ChatUseCase
from backend.spokes.Workspace.chat_backend.domain.constants.chat_constants import CAPITALS, CURRENCIES, PLANETS

# '한국 수도는 어디야?'와 같은 짧은 질문 형식만 받습니다.
CAPITAL_QUESTION = re.compile(
    r"(대한민국|한국|미국|일본|중국|탄자니아|프랑스|영국|독일|이탈리아|스페인|캐나다|호주|브라질|이집트)(?:\s*의)?\s*수도"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

# '지구는 몇번째 행성이야'
PLANET_QUESTION = re.compile(
    r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)\s*(?:는|은\s*)?몇\s*번째\s*행성"
    r"(?:이야|이에요|인가요)?\s*[?!.]*"
)

# '한국의 통화는 뭐야'
CURRENCY_QUESTION = re.compile(
    r"(한국|미국|중국|일본|영국)(?:\s*의)?\s*통화"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)


class ChatInteractor(ChatUseCase):
    def __init__(self):
        pass

    def answer(self, question: str) -> ChatDto:
        return ChatDto(answer=self._answer(question))

    @staticmethod
    def _answer(question: str) -> str:
        match = CAPITAL_QUESTION.fullmatch(question.strip())
        if match:
            country = match.group(1)
            return f"{CAPITALS[country]}입니다."

        match = PLANET_QUESTION.fullmatch(question.strip())
        if match:
            planet = match.group(1)
            return f" 태양계에서 {PLANETS[planet]} 행성이에요."

        match = CURRENCY_QUESTION.fullmatch(question.strip())
        if match:
            currency = match.group(1)
            return f"{CURRENCIES[currency]}입니다."

        return "해당 정보가 없습니다."
