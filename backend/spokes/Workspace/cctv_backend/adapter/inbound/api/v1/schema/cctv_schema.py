from pydantic import BaseModel

from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric


class CctvResponse(BaseModel):
    """구별 CCTV 설치 대수."""

    year: int
    district: str
    cctv_count: int


class DistrictStats(BaseModel):
    """구 하나의 지표별 값."""

    district: str
    cctv_count: int
    occurrence_count: int
    arrest_count: int
    population_count: int


class CctvMapResponse(BaseModel):
    """지표 하나로 색칠한 서울시 구별 지도."""

    metric: MapMetric
    colors: list[str]
    # 선택한 지표 값이 큰 순서로 정렬된 구별 값
    districts: list[DistrictStats]
    map_html: str
