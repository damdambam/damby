import math

from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import AllocationStrategy


class IntegerProgrammingStrategy(AllocationStrategy):
    """서울 전체 예상 검거 건수를 최대화하는 정수계획.

    목적함수가 구별로 분리되고 오목(로그)이므로, 한 대 더했을 때 늘어나는 예상 검거 건수가
    가장 큰 구부터 주는 한계이득 순 배분이 최소·최대·총량 제약 아래의 최적해다.
    """

    def __init__(self, slope: float):
        self.slope = slope

    def priority(self, seoul: SeoulModel, given: int) -> float:
        cctv_count = seoul.cctv_count + given
        return seoul.occurrence_count * self.slope * math.log((cctv_count + 1) / cctv_count)
