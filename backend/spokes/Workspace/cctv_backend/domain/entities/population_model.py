from dataclasses import dataclass


@dataclass
class PopulationModel:
    """구별 인구수."""

    year: int
    district: str
    population_count: int
