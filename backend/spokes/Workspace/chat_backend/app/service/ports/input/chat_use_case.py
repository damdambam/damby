from abc import ABC, abstractmethod

from backend.spokes.Workspace.chat_backend.app.service.dtos.chat_dto import ChatDto


class ChatUseCase(ABC):
    """짧은 상식 질문에 답합니다."""

    @abstractmethod
    def answer(self, question: str) -> ChatDto: ...
