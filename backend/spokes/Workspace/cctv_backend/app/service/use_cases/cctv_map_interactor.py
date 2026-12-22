from backend.spokes.Workspace.cctv_backend.app.service.dtos.cctv_map_dto import CctvMapDto, DistrictStatsDto
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.cctv_map_use_case import CctvMapUseCase
from backend.spokes.Workspace.cctv_backend.app.service.ports.output.district_repository import DistrictRepository
from backend.spokes.Workspace.cctv_backend.app.service.ports.output.map_renderer import MapRenderer
from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric

# 값이 클수록 진해지는 붉은색 단계
COLORS = ["#f8eced", "#e8c1c7", "#ce8d97", "#ab5564", "#7b2f3f", "#4f1e29"]


class CctvMapInteractor(CctvMapUseCase):
    def __init__(self, repository: DistrictRepository, renderer: MapRenderer):
        self.repository = repository
        self.renderer = renderer

    def create_map(self, metric: MapMetric) -> CctvMapDto:
        districts = self.repository.read_districts()
        # 선택한 지표 값이 큰 순서로 정렬합니다.
        ranked = sorted(districts, key=lambda seoul: getattr(seoul, metric), reverse=True)
        return CctvMapDto(
            metric=metric,
            colors=COLORS,
            districts=[
                DistrictStatsDto(
                    district=seoul.district,
                    cctv_count=seoul.cctv_count,
                    occurrence_count=seoul.occurrence_count,
                    arrest_count=seoul.arrest_count,
                    population_count=seoul.population_count,
                )
                for seoul in ranked
            ],
            map_html=self.renderer.render(districts, metric, COLORS),
        )
