from dataclasses import dataclass


@dataclass
class CctvModel:
    """구별 CCTV 설치 대수."""

    year: int
    district: str
    cctv_count: int
