from dataclasses import asdict

from backend.spokes.Workspace.cctv_backend.app.service.dtos.seoul_dto import (
    AllocationRowDto,
    SimulationDto,
    SimulationResultDto,
)
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.seoul_use_case import SeoulUseCase
from backend.spokes.Workspace.cctv_backend.app.service.ports.output.district_repository import DistrictRepository
from backend.spokes.Workspace.cctv_backend.app.service.ports.output.map_renderer import MapRenderer
from backend.spokes.Workspace.cctv_backend.domain.strategy.allocation_strategy import (
    AllocationStrategy,
    arrest_rate,
    arrest_rate_slope,
    expected_arrest_rate,
)
from backend.spokes.Workspace.cctv_backend.domain.strategy.equal_strategy import EqualStrategy
from backend.spokes.Workspace.cctv_backend.domain.strategy.greedy_strategy import GreedyStrategy
from backend.spokes.Workspace.cctv_backend.domain.strategy.integer_programming_strategy import IntegerProgrammingStrategy
from backend.spokes.Workspace.cctv_backend.domain.strategy.proportional_strategy import ProportionalStrategy
from backend.spokes.Workspace.cctv_backend.domain.strategy.weighted_strategy import WeightedStrategy
from backend.spokes.Workspace.cctv_backend.domain.value_objects.allocation_strategy_name import AllocationStrategyName

# 신규 배분이 많을수록 진해지는 초록색 단계
ALLOCATION_COLORS = ["#eaf1ef", "#c3d8cf", "#94b8aa", "#609280", "#386e5c", "#1d493b"]


class SeoulInteractor(SeoulUseCase):
    def __init__(self, repository: DistrictRepository, renderer: MapRenderer):
        self.repository = repository
        self.renderer = renderer

    def run_simulation(self, simulation: SimulationDto) -> SimulationResultDto:
        """조건을 확인한 뒤 선택한 전략으로 신규 CCTV를 배분하고, 예상 검거율과 지도를 돌려준다. 저장하지 않는다."""
        districts = self.repository.read_districts()
        district_count = len(districts)
        if simulation.min_per_district > simulation.max_per_district:
            raise ValueError("자치구별 최소는 최대보다 클 수 없습니다.")
        low = simulation.min_per_district * district_count
        high = simulation.max_per_district * district_count
        if not low <= simulation.target_count <= high:
            raise ValueError(
                f"신규 설치 목표는 {district_count}개 구 기준 {low:,}~{high:,}대 사이여야 합니다."
            )

        slope = arrest_rate_slope(districts)
        allocation = self._strategy(simulation.strategy, slope).allocate(
            districts, simulation.target_count, simulation.min_per_district, simulation.max_per_district
        )
        rows = sorted(
            (
                AllocationRowDto(
                    district=seoul.district,
                    cctv_count=seoul.cctv_count,
                    new_cctv_count=allocation[seoul.district],
                    arrest_rate=round(arrest_rate(seoul) * 100, 2),
                    expected_arrest_rate=round(expected_arrest_rate(seoul, allocation[seoul.district], slope) * 100, 2),
                )
                for seoul in districts
            ),
            key=lambda row: row.new_cctv_count,
            reverse=True,
        )
        # 서울 전체 검거율은 구별 검거율을 범죄 발생 건수로 가중평균한다.
        occurrence_total = sum(seoul.occurrence_count for seoul in districts)
        expected_arrests = sum(
            seoul.occurrence_count * expected_arrest_rate(seoul, allocation[seoul.district], slope)
            for seoul in districts
        )
        return SimulationResultDto(
            **asdict(simulation),
            district_count=district_count,
            arrest_rate=round(sum(seoul.arrest_count for seoul in districts) / occurrence_total * 100, 2),
            expected_arrest_rate=round(expected_arrests / occurrence_total * 100, 2),
            colors=ALLOCATION_COLORS,
            districts=rows,
            map_html=self.renderer.render(districts, "cctv_count", ALLOCATION_COLORS, allocation),
        )

    @staticmethod
    def _strategy(name: AllocationStrategyName, slope: float) -> AllocationStrategy:
        strategies: dict[AllocationStrategyName, AllocationStrategy] = {
            "equal": EqualStrategy(),
            "proportional": ProportionalStrategy(),
            "weighted": WeightedStrategy(),
            "greedy": GreedyStrategy(),
            "integer_programming": IntegerProgrammingStrategy(slope),
        }
        return strategies[name]

