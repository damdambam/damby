from pathlib import Path

import pandas as pd

from backend.spokes.Workspace.cctv_backend.app.service.ports.output.district_repository import DistrictRepository
from backend.spokes.Workspace.cctv_backend.domain.builder.allocation_builder import AllocationBuilder
from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel

MERGE_FILE = Path(__file__).resolve().parents[3] / "data" / "merge.csv"


class DistrictCsvRepository(DistrictRepository):
    def read_districts(self) -> list[SeoulModel]:
        rows = pd.read_csv(MERGE_FILE, encoding="utf-8-sig").to_dict(orient="records")
        return [
            AllocationBuilder()
            .district(row["district"])
            .cctv_count(int(row["cctv_count"]))
            .occurrence_count(int(row["occurrence_count"]))
            .arrest_count(int(row["arrest_count"]))
            .population_count(int(row["population_count"]))
            .latitude(float(row["latitude"]))
            .longitude(float(row["longitude"]))
            .build()
            for row in rows
        ]
