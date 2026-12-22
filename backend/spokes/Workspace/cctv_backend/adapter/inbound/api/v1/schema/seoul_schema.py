from pydantic import BaseModel, Field

from backend.spokes.Workspace.cctv_backend.domain.value_objects.allocation_strategy_name import AllocationStrategyName


class SimulationRequest(BaseModel):
    """화면의 시뮬레이션 설정값."""

    allocation_year: int = Field(ge=2025, le=2100)
    target_count: int = Field(ge=1)
    min_per_district: int = Field(ge=0)
    max_per_district: int = Field(ge=0)
    strategy: AllocationStrategyName


class AllocationRow(BaseModel):
    """구 하나의 신규 CCTV 배분과 검거율(%)."""

    district: str
    cctv_count: int
    new_cctv_count: int
    arrest_rate: float
    expected_arrest_rate: float


class SimulationResponse(SimulationRequest):
    """설정값, 구별 배분 결과와 배분 결과로 색칠한 지도."""

    district_count: int
    # 서울 전체 현재 검거율과 배분 후 예상 검거율(%)
    arrest_rate: float
    expected_arrest_rate: float
    colors: list[str]
    # 신규 배분이 많은 순서로 정렬된 구별 결과
    districts: list[AllocationRow]
    map_html: str
