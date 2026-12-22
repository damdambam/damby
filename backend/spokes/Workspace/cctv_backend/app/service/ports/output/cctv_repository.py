from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.domain.entities.cctv_model import CctvModel


class CctvRepository(ABC):
    """구별 CCTV 설치 대수를 읽습니다."""

    @abstractmethod
    def read_cctv_by_district(self) -> list[CctvModel]: ...
