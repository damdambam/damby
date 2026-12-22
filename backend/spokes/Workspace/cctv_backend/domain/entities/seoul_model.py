class SeoulModel:
    """merge.csv 한 행: 서울시 구별 CCTV·범죄·인구·위치."""

    def __init__(self):
        self._district: str | None = None
        self._cctv_count: int | None = None
        self._occurrence_count: int | None = None
        self._arrest_count: int | None = None
        self._population_count: int | None = None
        self._latitude: float | None = None
        self._longitude: float | None = None

    @property
    def district(self) -> str | None:
        return self._district

    @district.setter
    def district(self, district: str) -> None:
        self._district = district

    @property
    def cctv_count(self) -> int | None:
        return self._cctv_count

    @cctv_count.setter
    def cctv_count(self, cctv_count: int) -> None:
        self._cctv_count = cctv_count

    @property
    def occurrence_count(self) -> int | None:
        return self._occurrence_count

    @occurrence_count.setter
    def occurrence_count(self, occurrence_count: int) -> None:
        self._occurrence_count = occurrence_count

    @property
    def arrest_count(self) -> int | None:
        return self._arrest_count

    @arrest_count.setter
    def arrest_count(self, arrest_count: int) -> None:
        self._arrest_count = arrest_count

    @property
    def population_count(self) -> int | None:
        return self._population_count

    @population_count.setter
    def population_count(self, population_count: int) -> None:
        self._population_count = population_count

    @property
    def latitude(self) -> float | None:
        return self._latitude

    @latitude.setter
    def latitude(self, latitude: float) -> None:
        self._latitude = latitude

    @property
    def longitude(self) -> float | None:
        return self._longitude

    @longitude.setter
    def longitude(self, longitude: float) -> None:
        self._longitude = longitude
