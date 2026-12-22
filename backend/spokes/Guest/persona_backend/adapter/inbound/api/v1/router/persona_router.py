from fastapi import APIRouter

from backend.spokes.Guest.persona_backend.adapter.inbound.api.v1.schema.persona_schema import SajuRequest, SajuResponse
from backend.spokes.Guest.persona_backend.app.service.dtos.persona_dto import SajuQueryDto
from backend.spokes.Guest.persona_backend.app.service.ports.input.persona_use_case import PersonaUseCase
from backend.spokes.Guest.persona_backend.app.service.use_cases.persona_interactor import PersonaInteractor

router = APIRouter()
persona_use_case: PersonaUseCase = PersonaInteractor()


@router.post("/persona/saju", response_model=SajuResponse)
def post_saju(request: SajuRequest):
    return persona_use_case.get_saju(SajuQueryDto(**request.model_dump()))
