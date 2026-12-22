from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import AllocationStrategy


class EqualStrategy(AllocationStrategy):
    """적게 받은 구부터 채워 모든 구에 고르게 나눈다."""

    def priority(self, seoul: SeoulModel, given: int) -> float:
        return -given
