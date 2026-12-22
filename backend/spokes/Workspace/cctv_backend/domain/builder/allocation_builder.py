from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel

REQUIRED_FIELDS = (
    "district",
    "cctv_count",
    "occurrence_count",
    "arrest_count",
    "population_count",
    "latitude",
    "longitude",
)


class AllocationBuilder:
    """SeoulModel을 값 하나씩 단계별로 조립한다."""

    def __init__(self):
        self._seoul = SeoulModel()

    def district(self, district: str) -> "AllocationBuilder":
        self._seoul.district = district
        return self

    def cctv_count(self, cctv_count: int) -> "AllocationBuilder":
        self._seoul.cctv_count = cctv_count
        return self

    def occurrence_count(self, occurrence_count: int) -> "AllocationBuilder":
        self._seoul.occurrence_count = occurrence_count
        return self

    def arrest_count(self, arrest_count: int) -> "AllocationBuilder":
        self._seoul.arrest_count = arrest_count
        return self

    def population_count(self, population_count: int) -> "AllocationBuilder":
        self._seoul.population_count = population_count
        return self

    def latitude(self, latitude: float) -> "AllocationBuilder":
        self._seoul.latitude = latitude
        return self

    def longitude(self, longitude: float) -> "AllocationBuilder":
        self._seoul.longitude = longitude
        return self

    def build(self) -> SeoulModel:
        """빠진 값이 없는지 확인한 뒤 완성된 SeoulModel을 반환하고, 다음 조립을 위해 새로 시작한다."""
        missing = [field for field in REQUIRED_FIELDS if getattr(self._seoul, field) is None]
        if missing:
            raise ValueError(f"SeoulModel에 값이 없습니다: {', '.join(missing)}")
        seoul, self._seoul = self._seoul, SeoulModel()
        return seoul
