from dataclasses import asdict
from pathlib import Path

import pandas as pd

from backend.spokes.Workspace.cctv_backend.app.service.ports.output.cctv_repository import CctvRepository
from backend.spokes.Workspace.cctv_backend.domain.entities.cctv_model import CctvModel

CCTV_FILE = Path(__file__).resolve().parents[3] / "data" / "original_data" / "cctv.xlsx"
BASE_YEAR = 2025


class CctvExcelRepository(CctvRepository):
    def read_cctv_by_district(self) -> list[CctvModel]:
        """기준 연도의 구별 CCTV 설치 대수를 '계'를 제외하고 반환한다."""
        # 1행 제목, 2행 단위, 3행 헤더, 마지막은 각주라서 구분이 비어 있다.
        raw = (
            pd.read_excel(CCTV_FILE, header=2, usecols=["구분", f"{BASE_YEAR}년"])
            .rename(columns={"구분": "district", f"{BASE_YEAR}년": "cctv_count"})
            .dropna(how="all")
        )
        by_district = raw[raw["district"] != "계"].sort_values("district")
        return [
            CctvModel(year=BASE_YEAR, district=row["district"], cctv_count=int(row["cctv_count"]))
            for row in by_district.to_dict(orient="records")
        ]


if __name__ == "__main__":
    cctvs = pd.DataFrame([asdict(cctv) for cctv in CctvExcelRepository().read_cctv_by_district()])
    print(cctvs.to_string(index=False))
