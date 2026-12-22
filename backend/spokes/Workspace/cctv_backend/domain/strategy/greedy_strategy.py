from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import AllocationStrategy


class GreedyStrategy(AllocationStrategy):
    """매번 인구 1천 명당 CCTV가 가장 적은 구에 한 대를 준다."""

    def priority(self, seoul: SeoulModel, given: int) -> float:
        return -(seoul.cctv_count + given) / seoul.population_count
