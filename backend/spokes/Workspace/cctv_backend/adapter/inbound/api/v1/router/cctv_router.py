from fastapi import APIRouter, HTTPException

from backend.spokes.Workspace.cctv_backend.adapter.inbound.api.v1.schema.cctv_schema import CctvMapResponse, CctvResponse
from backend.spokes.Workspace.cctv_backend.adapter.inbound.api.v1.schema.seoul_schema import SimulationRequest, SimulationResponse
from backend.spokes.Workspace.cctv_backend.adapter.outbound.map.folium_map_renderer import FoliumMapRenderer
from backend.spokes.Workspace.cctv_backend.adapter.outbound.repository.cctv_excel_repository import CctvExcelRepository
from backend.spokes.Workspace.cctv_backend.adapter.outbound.repository.district_csv_repository import DistrictCsvRepository
from backend.spokes.Workspace.cctv_backend.app.service.dtos.seoul_dto import SimulationDto
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.cctv_map_use_case import CctvMapUseCase
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.cctv_use_case import CctvUseCase
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.seoul_use_case import SeoulUseCase
from backend.spokes.Workspace.cctv_backend.app.service.use_cases.cctv_interactor import CctvInteractor
from backend.spokes.Workspace.cctv_backend.app.service.use_cases.cctv_map_interactor import CctvMapInteractor
from backend.spokes.Workspace.cctv_backend.app.service.use_cases.seoul_interactor import SeoulInteractor
from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric

router = APIRouter()
cctv_use_case: CctvUseCase = CctvInteractor(CctvExcelRepository())
cctv_map_use_case: CctvMapUseCase = CctvMapInteractor(DistrictCsvRepository(), FoliumMapRenderer())
seoul_use_case: SeoulUseCase = SeoulInteractor(DistrictCsvRepository(), FoliumMapRenderer())


@router.get("/cctv", response_model=list[CctvResponse])
def get_cctv():
    return cctv_use_case.fetch_cctv_by_district()


@router.get("/cctv/map", response_model=CctvMapResponse)
def get_cctv_map(metric: MapMetric = "cctv_count"):
    return cctv_map_use_case.create_map(metric)


@router.post("/cctv/simulation", response_model=SimulationResponse)
def post_simulation(request: SimulationRequest):
    try:
        return seoul_use_case.run_simulation(SimulationDto(**request.model_dump()))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
