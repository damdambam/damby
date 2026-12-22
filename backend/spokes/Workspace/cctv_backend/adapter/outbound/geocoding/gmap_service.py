from pathlib import Path

import httpx
import pandas as pd
from dotenv import dotenv_values

ENV_FILE = Path(__file__).resolve().parents[5] / "Admin" / "main_backend" / ".env"
GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"

# 서울 31개 경찰서. crime.csv에는 관서명이 없어서 직접 적었다.
STATIONS = [
    "중부서", "종로서", "남대문서", "서대문서", "혜화서", "용산서", "성북서", "동대문서",
    "마포서", "영등포서", "성동서", "동작서", "광진서", "서부서", "강북서", "금천서",
    "중랑서", "강남서", "관악서", "강서서", "강동서", "종암서", "구로서", "서초서",
    "양천서", "송파서", "노원서", "방배서", "은평서", "도봉서", "수서서",
]

# 이름으로 찾으면 버스 정류장(강북, 노원)이나 다른 주소(중랑, 중부)가 나와서 도로명주소로 찾는다.
STATION_ADDRESSES = {
    "강북서": "서울특별시 강북구 오패산로 406",
    "노원서": "서울특별시 노원구 노원로 283",
    "중랑서": "서울특별시 중랑구 신내역로3길 40-10 서울중랑경찰서",  # 주소만 넣으면 40-11이 나온다.
    "중부서": "서울특별시 중구 수표로 27",
}


class GoogleMapSingleton:
    """항상 같은 객체를 돌려주는 Google Geocoding API 클라이언트."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            api_key = dotenv_values(ENV_FILE).get("GOOGLE_MAPS_API_KEY")
            if not api_key:
                raise RuntimeError("GOOGLE_MAPS_API_KEY가 main_backend/.env에 없습니다.")
            cls._instance = super().__new__(cls)
            cls._instance._api_key = api_key
        return cls._instance

    def geocode(self, address: str, language: str = "ko") -> list[dict]:
        # 요청 URL에 키가 들어가므로 URL이 담기는 raise_for_status()는 쓰지 않는다.
        res = httpx.get(
            GEOCODE_URL,
            params={"address": address, "language": language, "region": "kr", "key": self._api_key},
            timeout=10,
        )
        if res.status_code != 200:
            raise RuntimeError(f"Geocoding API HTTP 오류: {res.status_code}")
        body = res.json()
        if body["status"] not in ("OK", "ZERO_RESULTS"):
            raise RuntimeError(f"Geocoding API 오류: {body['status']} {body.get('error_message', '')}")
        return body["results"]


class GMapService:
    def __init__(self):
        self.gmaps = GoogleMapSingleton()

    def extract_police_station(self, stations: list[str] = STATIONS) -> pd.DataFrame:
        """경찰서별 주소, 위도, 경도, 자치구를 조회한다. 찾지 못한 값은 비워 둔다."""
        rows = []
        for station in stations:
            name = f"서울{station[:-1]}경찰서"
            results = self.gmaps.geocode(STATION_ADDRESSES.get(station, name))
            address = results[0]["formatted_address"] if results else None
            location = results[0]["geometry"]["location"] if results else {}
            district = self._find_district(results[:1])
            if results and district is None:
                # 버스 정류장처럼 주소에 구가 없는 결과는 좌표로 다시 찾는다.
                district = self._find_district(self.gmaps.geocode(f"{location['lat']},{location['lng']}"))
            rows.append(
                {
                    "station_name": name,
                    "address": address,
                    "latitude": location.get("lat"),
                    "longitude": location.get("lng"),
                    "district": district,
                }
            )
        return pd.DataFrame(rows)

    @staticmethod
    def _find_district(results: list[dict]) -> str | None:
        # '강북경찰서입구'처럼 구로 끝나는 다른 단어가 있어서 주소 문자열 대신 자치구 항목을 읽는다.
        for result in results:
            for component in result["address_components"]:
                if "sublocality_level_1" in component["types"]:
                    return component["long_name"]
        return None


if __name__ == "__main__":
    is_same = GoogleMapSingleton() is GoogleMapSingleton()
    print("동일한 객체입니다." if is_same else "다른 객체입니다.")
    print(GMapService().extract_police_station().to_string(index=False))
