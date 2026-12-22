from dataclasses import dataclass


@dataclass
class CrimeModel:
    """구별 5대 범죄(살인, 강도, 강간·강제추행, 절도, 폭력) 합산 건수."""

    year: int
    district: str
    occurrence_count: int
    arrest_count: int
