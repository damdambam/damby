from dataclasses import dataclass

from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric


@dataclass
class DistrictStatsDto:
    district: str
    cctv_count: int
    occurrence_count: int
    arrest_count: int
    population_count: int


@dataclass
class CctvMapDto:
    metric: MapMetric
    colors: list[str]
    districts: list[DistrictStatsDto]
    map_html: str
