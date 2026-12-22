from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import AllocationStrategy


class WeightedStrategy(AllocationStrategy):
    """기존 CCTV 1대당 범죄 발생 건수를 가중치로 삼아 비례해 나눈다."""

    def priority(self, seoul: SeoulModel, given: int) -> float:
        return seoul.occurrence_count / seoul.cctv_count / (given + 1)
