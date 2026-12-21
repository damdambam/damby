from fastapi import APIRouter

from models.persona_model import SajuRequest, SajuResponse
from services.persona_service import PersonaService

router = APIRouter()
service = PersonaService()


@router.post("/persona/saju", response_model=SajuResponse)
def post_saju(request: SajuRequest):
    return service.get_saju(request)
