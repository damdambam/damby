from typing import Literal

from pydantic import BaseModel, Field

AllocationStrategyName = Literal["equal", "proportional", "weighted", "greedy", "integer_programming"]


class SimulationRequest(BaseModel):
    """화면의 시뮬레이션 설정값. 조건 확인만 하고 배분 계산은 하지 않는다."""

    allocation_year: int = Field(ge=2025, le=2100)
    target_count: int = Field(ge=1)
    min_per_district: int = Field(ge=0)
    max_per_district: int = Field(ge=0)
    strategy: AllocationStrategyName


class SimulationResponse(SimulationRequest):
    """검증을 통과한 설정값과 배분 대상 자치구 수."""

    district_count: int


class SeoulStateRequest(BaseModel):
    """화면에서 조정한 구 하나의 지표 값."""

    district: str = Field(min_length=1)
    cctv_count: int = Field(ge=0)
    occurrence_count: int = Field(ge=0)
    arrest_count: int = Field(ge=0)
    population_count: int = Field(ge=0)


class SeoulStateResponse(SeoulStateRequest):
    """SeoulModel 프로퍼티에 담긴 값. 위치는 merge.csv에서 채운다."""

    latitude: float
    longitude: float


class SeoulModel:
    """merge.csv 한 행: 서울시 구별 CCTV·범죄·인구·위치."""

    def __init__(self):
        self._district: str | None = None
        self._cctv_count: int | None = None
        self._occurrence_count: int | None = None
        self._arrest_count: int | None = None
        self._population_count: int | None = None
        self._latitude: float | None = None
        self._longitude: float | None = None

    @property
    def district(self) -> str | None:
        return self._district

    @district.setter
    def district(self, district: str) -> None:
        self._district = district

    @property
    def cctv_count(self) -> int | None:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, cctv_count: int) -> None:
        self._cctv_count = cctv_count

    @property
    def occurrence_count(self) -> int | None:
        return self._occurrence_count

    @occurrence_count.setter
    def occurrence_count(self, occurrence_count: int) -> None:
        self._occurrence_count = occurrence_count

    @property
    def arrest_count(self) -> int | None:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, arrest_count: int) -> None:
        self._arrest_count = arrest_count

    @property
    def population_count(self) -> int | None:
        return self._population_count

    @population_count.setter
    def population_count(self, population_count: int) -> None:
        self._population_count = population_count

    @property
    def latitude(self) -> float | None:
        return self._latitude

    @latitude.setter
    def latitude(self, latitude: float) -> None:
        self._latitude = latitude

    @property
    def longitude(self) -> float | None:
        return self._longitude

    @longitude.setter
    def longitude(self, longitude: float) -> None:
        self._longitude = longitude
