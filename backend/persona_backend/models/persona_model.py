from datetime import date
from typing import Annotated

from pydantic import BaseModel, StringConstraints


class SajuRequest(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
    birth_date: date


class SajuResponse(BaseModel):
    name: str
    birth_date: date
    zodiac: str
    element: str
    summary: str
