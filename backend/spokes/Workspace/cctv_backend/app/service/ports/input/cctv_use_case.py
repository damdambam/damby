from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.app.service.dtos.cctv_dto import CctvDto


class CctvUseCase(ABC):
    """구별 CCTV 설치 대수를 조회합니다."""

    @abstractmethod
    def fetch_cctv_by_district(self) -> list[CctvDto]: ...
