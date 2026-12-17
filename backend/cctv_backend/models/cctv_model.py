from pathlib import Path

import pandas as pd
from pydantic import BaseModel

CCTV_FILE = Path(__file__).resolve().parents[1] / "data" / "original_data" / "cctv.xlsx"
BASE_YEAR = 2025


class CctvModel(BaseModel):
    """구별 CCTV 설치 대수."""

    year: int
    district: str
    cctv_count: int


def read_cctv_by_district() -> list[CctvModel]:
    """기준 연도의 구별 CCTV 설치 대수를 '계'를 제외하고 반환한다."""
    # 1행 제목, 2행 단위, 3행 헤더, 마지막은 각주라서 구분이 비어 있다.
    raw = (
        pd.read_excel(CCTV_FILE, header=2, usecols=["구분", f"{BASE_YEAR}년"])
        .rename(columns={"구분": "district", f"{BASE_YEAR}년": "cctv_count"})
        .dropna(how="all")
    )
    by_district = raw[raw["district"] != "계"].sort_values("district")
    return [CctvModel(year=BASE_YEAR, **row) for row in by_district.to_dict(orient="records")]


if __name__ == "__main__":
    cctvs = pd.DataFrame([cctv.model_dump() for cctv in read_cctv_by_district()])
    print(cctvs.to_string(index=False))
