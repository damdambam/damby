from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric


class MapRenderer(ABC):
    """구별 값을 지표 하나로 색칠한 지도 HTML을 그립니다."""

    @abstractmethod
    def render(
        self,
        districts: list[SeoulModel],
        metric: MapMetric,
        colors: list[str],
        allocation: dict[str, int] | None = None,
    ) -> str:
        """allocation을 주면 지표 대신 구별 신규 CCTV 배분 대수로 색칠합니다."""
