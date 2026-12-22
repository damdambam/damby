from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel


class DistrictRepository(ABC):
    """서울시 구별 CCTV·범죄·인구·위치를 읽습니다."""

    @abstractmethod
    def read_districts(self) -> list[SeoulModel]: ...
