from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.app.service.dtos.cctv_map_dto import CctvMapDto
from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric


class CctvMapUseCase(ABC):
    """지표 하나로 색칠한 서울시 구별 지도를 만듭니다."""

    @abstractmethod
    def create_map(self, metric: MapMetric) -> CctvMapDto: ...
