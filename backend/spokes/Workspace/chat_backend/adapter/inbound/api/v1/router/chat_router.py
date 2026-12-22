from fastapi import APIRouter

from backend.spokes.Workspace.chat_backend.adapter.inbound.api.v1.schema.chat_schema import ChatRequest, ChatResponse
from backend.spokes.Workspace.chat_backend.app.service.ports.input.chat_use_case import ChatUseCase
from backend.spokes.Workspace.chat_backend.app.service.use_cases.chat_interactor import ChatInteractor

router = APIRouter()
chat_use_case: ChatUseCase = ChatInteractor()


@router.post("/chat", response_model=ChatResponse)
def chat(data: ChatRequest):
    return chat_use_case.answer(data.question)
