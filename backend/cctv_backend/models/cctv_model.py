from pydantic import BaseModel


class CctvModel(BaseModel):
    title: str = "Cctv"
    count: int = 0
