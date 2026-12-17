from fastapi import APIRouter

from models.cctv_map_model import CctvMapResponse, MapMetric
from models.cctv_model import CctvModel
from services.cctv_map_service import CctvMapService
from services.cctv_service import CCTVServie

router = APIRouter()
service = CCTVServie()
map_service = CctvMapService()


@router.get("/cctv", response_model=list[CctvModel])
def get_cctv():
    return service.fetch_cctv_by_district()


@router.get("/cctv/map", response_model=CctvMapResponse)
def get_cctv_map(metric: MapMetric = "cctv_count"):
    return map_service.create_map(metric)
