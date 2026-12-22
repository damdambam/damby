from dataclasses import asdict
from pathlib import Path

import pandas as pd

from backend.spokes.Workspace.cctv_backend.domain.entities.crime_model import CrimeModel

CRIME_FILE = Path(__file__).resolve().parents[3] / "data" / "original_data" / "crime.csv"
BASE_YEAR = 2021


class CrimeCsvRepository:
    def read_crime_by_district(self) -> list[CrimeModel]:
        """기준 연도의 범죄 발생·검거 건수를 유형 구분 없이 구별로 합산한다."""
        # 1행은 한글 헤더, 2행은 영문 컬럼명이라서 2행을 헤더로 쓴다.
        raw = pd.read_csv(CRIME_FILE, header=1, encoding="utf-8-sig").rename(
            columns={
                "yr": "year",
                "signgu": "district",
                "ocrn_cnt": "occurrence_count",
                "arst_cnt": "arrest_count",
            }
        )
        by_district = (
            raw[raw["year"] == BASE_YEAR]
            .groupby(["year", "district"], as_index=False)[["occurrence_count", "arrest_count"]]
            .sum()
        )
        return [CrimeModel(**row) for row in by_district.to_dict(orient="records")]


if __name__ == "__main__":
    crimes = pd.DataFrame([asdict(crime) for crime in CrimeCsvRepository().read_crime_by_district()])
    print(crimes.to_string(index=False))
    print(crimes[["occurrence_count", "arrest_count"]].sum().to_string())
