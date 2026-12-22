import heapq
import math
from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel


def arrest_rate(seoul: SeoulModel) -> float:
    return seoul.arrest_count / seoul.occurrence_count


def arrest_rate_slope(districts: list[SeoulModel]) -> float:
    """검거율 = a + b·ln(인구 1천 명당 CCTV)로 가정하고 25개 구에 최소제곱으로 맞춘 기울기 b."""
    xs = [math.log(seoul.cctv_count / seoul.population_count * 1000) for seoul in districts]
    ys = [arrest_rate(seoul) for seoul in districts]
    x_mean, y_mean = sum(xs) / len(xs), sum(ys) / len(ys)
    return sum((x - x_mean) * (y - y_mean) for x, y in zip(xs, ys)) / sum((x - x_mean) ** 2 for x in xs)


def expected_arrest_rate(seoul: SeoulModel, new_cctv_count: int, slope: float) -> float:
    """현재 검거율에 CCTV 증가분 효과 b·ln((기존+신규)/기존)을 더한다."""
    return arrest_rate(seoul) + slope * math.log((seoul.cctv_count + new_cctv_count) / seoul.cctv_count)


class AllocationStrategy(ABC):
    """모든 구에 최소 대수를 먼저 주고, 남은 대수를 우선순위가 가장 높은 구에 한 대씩 준다."""

    def allocate(
        self, districts: list[SeoulModel], target_count: int, min_per_district: int, max_per_district: int
    ) -> dict[str, int]:
        given = {seoul.district: min_per_district for seoul in districts}
        heap = [
            (-self.priority(seoul, min_per_district), index)
            for index, seoul in enumerate(districts)
            if min_per_district < max_per_district
        ]
        heapq.heapify(heap)
        for _ in range(target_count - min_per_district * len(districts)):
            _, index = heapq.heappop(heap)
            seoul = districts[index]
            given[seoul.district] += 1
            if given[seoul.district] < max_per_district:
                heapq.heappush(heap, (-self.priority(seoul, given[seoul.district]), index))
        return given

    @abstractmethod
    def priority(self, seoul: SeoulModel, given: int) -> float:
        """이미 given대를 받은 구에 다음 한 대를 줄 우선순위. 클수록 먼저 받는다."""
