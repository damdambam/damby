from abc import ABC, abstractmethod

from backend.spokes.Workspace.cctv_backend.app.service.dtos.seoul_dto import SimulationDto, SimulationResultDto


class SeoulUseCase(ABC):
    """시뮬레이션 조건으로 신규 CCTV를 배분합니다."""

    @abstractmethod
    def run_simulation(self, simulation: SimulationDto) -> SimulationResultDto: ...
