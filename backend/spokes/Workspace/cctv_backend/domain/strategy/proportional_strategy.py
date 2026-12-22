from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import AllocationStrategy


class ProportionalStrategy(AllocationStrategy):
    """범죄 발생 건수에 비례해 나눈다(동트 방식)."""

    def priority(self, seoul: SeoulModel, given: int) -> float:
        return seoul.occurrence_count / (given + 1)
