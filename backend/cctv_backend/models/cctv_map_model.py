from typing import Literal

from pydantic import BaseModel

MapMetric = Literal["cctv_count", "occurrence_count", "arrest_count", "population_count"]


class DistrictValue(BaseModel):
    district: str
    value: int


class CctvMapResponse(BaseModel):
    """지표 하나로 색칠한 서울시 구별 지도."""

    metric: MapMetric
    colors: list[str]
    # 값이 큰 순서로 정렬된 구별 값
    districts: list[DistrictValue]
    map_html: str
