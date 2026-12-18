from fastapi import APIRouter, HTTPException

from models.cctv_map_model import CctvMapResponse, MapMetric
from models.cctv_model import CctvModel
from models.seoul_model import (
    SeoulStateRequest,
    SeoulStateResponse,
    SimulationRequest,
    SimulationResponse,
)
from services.cctv_map_service import CctvMapService
from services.cctv_service import CCTVServie
from services.seoul_service import SeoulService

router = APIRouter()
service = CCTVServie()
map_service = CctvMapService()
seoul_service = SeoulService()


@router.get("/cctv", response_model=list[CctvModel])
def get_cctv():
    return service.fetch_cctv_by_district()


@router.get("/cctv/map", response_model=CctvMapResponse)
def get_cctv_map(metric: MapMetric = "cctv_count"):
    return map_service.create_map(metric)


@router.post("/cctv/seoul", response_model=SeoulStateResponse)
def post_seoul_state(request: SeoulStateRequest):
    try:
        return seoul_service.apply_state(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/cctv/simulation", response_model=SimulationResponse)
def post_simulation(request: SimulationRequest):
    try:
        return seoul_service.check_simulation(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
