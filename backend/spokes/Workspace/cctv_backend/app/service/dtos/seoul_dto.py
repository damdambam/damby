from dataclasses import dataclass

from backend.spokes.Workspace.cctv_backend.domain.value_objects.allocation_strategy_name import AllocationStrategyName


@dataclass
class SimulationDto:
    allocation_year: int
    target_count: int
    min_per_district: int
    max_per_district: int
    strategy: AllocationStrategyName


@dataclass
class AllocationRowDto:
    district: str
    cctv_count: int
    new_cctv_count: int
    arrest_rate: float
    expected_arrest_rate: float


@dataclass
class SimulationResultDto(SimulationDto):
    district_count: int
    arrest_rate: float
    expected_arrest_rate: float
    colors: list[str]
    districts: list[AllocationRowDto]
    map_html: str
