from dataclasses import dataclass


@dataclass
class CctvDto:
    year: int
    district: str
    cctv_count: int
