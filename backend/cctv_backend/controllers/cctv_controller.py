from fastapi import APIRouter

from backend.cctv_backend.models.cctv_model import CctvModel
from backend.cctv_backend.services.cctv_service import CCTVServie

router = APIRouter()
service = CCTVServie()


@router.get("/cctv", response_model=list[CctvModel])
def get_cctv():
    return service.fetch_cctv_by_district()
