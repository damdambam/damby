from dataclasses import dataclass
from datetime import date


@dataclass
class SajuQueryDto:
    name: str
    birth_date: date


@dataclass
class SajuDto:
    name: str
    birth_date: date
    zodiac: str
    element: str
    summary: str
