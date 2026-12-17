from pathlib import Path

import pandas as pd
from pydantic import BaseModel

POPULATION_FILE = Path(__file__).resolve().parents[1] / "data" / "original_data" / "population.csv"
BASE_YEAR = 2025


class PopulationModel(BaseModel):
    """구별 인구수."""

    year: int
    district: str
    population_count: int


def read_population_by_district() -> list[PopulationModel]:
    """기준 연도의 구별 인구수를 '계'를 제외하고 반환한다."""
    # 1행은 한글 헤더, 2행은 영문 컬럼명이라서 2행을 헤더로 쓴다.
    raw = pd.read_csv(
        POPULATION_FILE,
        header=1,
        usecols=["stats_yr", "sigungu_nm", "popl_cnt"],
        encoding="utf-8-sig",
    ).rename(
        columns={
            "stats_yr": "year",
            "sigungu_nm": "district",
            "popl_cnt": "population_count",
        }
    )
    by_district = raw[(raw["year"] == BASE_YEAR) & (raw["district"] != "계")].sort_values("district")
    return [PopulationModel(**row) for row in by_district.to_dict(orient="records")]


if __name__ == "__main__":
    populations = pd.DataFrame([population.model_dump() for population in read_population_by_district()])
    print(populations.to_string(index=False))
    print("total", populations["population_count"].sum())
