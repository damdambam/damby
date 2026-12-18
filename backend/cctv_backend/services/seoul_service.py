from pathlib import Path

import pandas as pd

from builder.allocation_builder import AllocationBuilder
from models.seoul_model import (
    SeoulModel,
    SeoulStateRequest,
    SeoulStateResponse,
    SimulationRequest,
    SimulationResponse,
)

MERGE_FILE = Path(__file__).resolve().parents[1] / "data" / "merge.csv"


class SeoulService:
    def __init__(self):
        pass

    def apply_state(self, request: SeoulStateRequest) -> SeoulStateResponse:
        """요청 파라미터를 SeoulModel 프로퍼티로 조립해 그대로 돌려준다. 저장하지 않는다."""
        locations = pd.read_csv(MERGE_FILE, encoding="utf-8-sig").set_index("district")
        if request.district not in locations.index:
            raise ValueError(f"알 수 없는 자치구입니다: {request.district}")
        location = locations.loc[request.district]

        # FastAPI는 요청을 여러 스레드에서 처리하므로 빌더를 요청마다 새로 만든다.
        seoul = (
            AllocationBuilder()
            .district(request.district)
            .cctv_count(request.cctv_count)
            .occurrence_count(request.occurrence_count)
            .arrest_count(request.arrest_count)
            .population_count(request.population_count)
            .latitude(float(location["latitude"]))
            .longitude(float(location["longitude"]))
            .build()
        )
        return self._to_response(seoul)

    def check_simulation(self, request: SimulationRequest) -> SimulationResponse:
        """시뮬레이션 조건이 서울 자치구 수로 배분 가능한지만 확인해 돌려준다. 저장하지 않는다."""
        district_count = len(pd.read_csv(MERGE_FILE, encoding="utf-8-sig"))
        if request.min_per_district > request.max_per_district:
            raise ValueError("자치구별 최소는 최대보다 클 수 없습니다.")
        low = request.min_per_district * district_count
        high = request.max_per_district * district_count
        if not low <= request.target_count <= high:
            raise ValueError(
                f"신규 설치 목표는 {district_count}개 구 기준 {low:,}~{high:,}대 사이여야 합니다."
            )
        return SimulationResponse(**request.model_dump(), district_count=district_count)

    @staticmethod
    def _to_response(seoul: SeoulModel) -> SeoulStateResponse:
        return SeoulStateResponse(
            district=seoul.district,
            cctv_count=seoul.cctv_count,
            occurrence_count=seoul.occurrence_count,
            arrest_count=seoul.arrest_count,
            population_count=seoul.population_count,
            latitude=seoul.latitude,
            longitude=seoul.longitude,
        )
