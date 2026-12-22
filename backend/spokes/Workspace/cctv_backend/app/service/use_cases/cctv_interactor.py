from backend.spokes.Workspace.cctv_backend.app.service.dtos.cctv_dto import CctvDto
from backend.spokes.Workspace.cctv_backend.app.service.ports.input.cctv_use_case import CctvUseCase
from backend.spokes.Workspace.cctv_backend.app.service.ports.output.cctv_repository import CctvRepository


class CctvInteractor(CctvUseCase):
    def __init__(self, repository: CctvRepository):
        self.repository = repository

    def fetch_cctv_by_district(self) -> list[CctvDto]:
        return [
            CctvDto(year=cctv.year, district=cctv.district, cctv_count=cctv.cctv_count)
            for cctv in self.repository.read_cctv_by_district()
        ]
