from fastapi import APIRouter

from models.cctv_model import CctvModel
from services.cctv_service import CctvService

router = APIRouter()
service = CctvService()


@router.get("/cctv", response_model=CctvModel)
def get_cctv():
    return service.fetch_initial_data()


@router.post("/cctv/increment", response_model=CctvModel)
def increment_cctv(current: CctvModel):
    return service.increment(current)
