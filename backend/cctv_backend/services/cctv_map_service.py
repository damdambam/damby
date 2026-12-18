import json
from pathlib import Path

from branca.colormap import LinearColormap
from branca.element import Element
import folium
import pandas as pd

from models.cctv_map_model import CctvMapResponse, DistrictStats, MapMetric

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
MERGE_FILE = DATA_DIR / "merge.csv"
GEO_FILE = DATA_DIR / "geo_data" / "seoul.json"

# 값이 클수록 진해지는 붉은색 단계
COLORS = ["#fbe9eb", "#f0b9c1", "#dc7f8d", "#bd4358", "#8f1b33", "#5e0f20"]
METRIC_LABELS: dict[MapMetric, str] = {
    "cctv_count": "CCTV 설치 (2025년)",
    "occurrence_count": "범죄 발생 (2021년)",
    "arrest_count": "범죄 검거 (2021년)",
    "population_count": "인구 (2025년)",
}
# 화면의 유리 배경이 비치도록 지도 배경을 투명하게 한다.
MAP_STYLE = """
<style>
  html, body, body .leaflet-container { background: transparent; font-family: "Noto Sans KR", "Malgun Gothic", sans-serif; }
  .leaflet-interactive:focus { outline: none; }
  .district-label { color: #1c1c22; font-size: 11px; font-weight: 600; text-align: center; white-space: nowrap; }
  .district-label.on-dark { color: #fff; }
  @media (max-width: 480px) { .district-label { font-size: 8px; } }
  .leaflet-tooltip.district-tooltip { border: 0; border-radius: 12px; padding: 8px 12px; color: #1c1c22;
    font-size: 12px; box-shadow: 0 8px 20px -8px rgb(45 45 70 / 45%); }
</style>
"""


class CctvMapService:
    def create_map(self, metric: MapMetric) -> CctvMapResponse:
        data = pd.read_csv(MERGE_FILE, encoding="utf-8-sig").set_index("district")
        ranked = data.sort_values(metric, ascending=False)
        return CctvMapResponse(
            metric=metric,
            colors=COLORS,
            districts=[
                DistrictStats(district=name, **{key: int(row[key]) for key in METRIC_LABELS})
                for name, row in ranked.iterrows()
            ],
            map_html=self._draw(data, metric),
        )

    def _draw(self, data: pd.DataFrame, metric: MapMetric) -> str:
        geo = json.loads(GEO_FILE.read_text(encoding="utf-8"))
        for feature in geo["features"]:
            row = data.loc[feature["properties"]["name"]]
            feature["properties"].update({key: f"{int(row[key]):,}" for key in METRIC_LABELS})

        values = data[metric]
        colormap = LinearColormap(COLORS, vmin=values.min(), vmax=values.max())

        seoul = folium.Map(tiles=None, zoom_snap=0, scroll_wheel_zoom=False, attribution_control=False)
        # 이 지도에 필요한 Leaflet만 남기고 folium이 기본으로 넣는 Bootstrap, jQuery 등은 뺀다.
        seoul.default_js = [link for link in seoul.default_js if link[0] == "leaflet"]
        seoul.default_css = [link for link in seoul.default_css if link[0] == "leaflet_css"]
        seoul.get_root().header.add_child(Element(MAP_STYLE))

        layer = folium.GeoJson(
            geo,
            style_function=lambda feature: {
                "fillColor": colormap(values[feature["properties"]["name"]]),
                "fillOpacity": 1,
                "color": "#ffffff",
                "weight": 1.5,
            },
            highlight_function=lambda _: {"color": "#1c1c22", "weight": 2.5},
            tooltip=folium.GeoJsonTooltip(
                fields=["name", *METRIC_LABELS],
                aliases=["자치구", *METRIC_LABELS.values()],
                class_name="district-tooltip",
            ),
        ).add_to(seoul)
        # 구를 클릭하면 지도를 담은 화면에 구 이름을 알린다. 지도 스크립트가 모두 실행된 뒤에 연결한다.
        seoul.get_root().script.add_child(Element(
            'document.addEventListener("DOMContentLoaded", () => {'
            f' {layer.get_name()}.on("click", (event) => window.parent.postMessage('
            '{ type: "district_select", district: event.propagatedFrom.feature.properties.name }, "*")); });'
        ))
        for feature in geo["features"]:
            is_dark = values[feature["properties"]["name"]] > values.min() + (values.max() - values.min()) * 0.5
            self._add_label(seoul, feature, "district-label on-dark" if is_dark else "district-label")
        seoul.fit_bounds(layer.get_bounds(), padding=(12, 12))
        return seoul.get_root().render()

    @staticmethod
    def _add_label(seoul: folium.Map, feature: dict, class_name: str) -> None:
        # 이름이 경계선에 걸리지 않도록 구 모양의 무게중심에 놓는다.
        ring = feature["geometry"]["coordinates"][0]
        edges = [(x1, y1, x2, y2, x1 * y2 - x2 * y1) for (x1, y1, *_), (x2, y2, *_) in zip(ring, ring[1:])]
        area = sum(cross for *_, cross in edges) * 3
        longitude = sum((x1 + x2) * cross for x1, _, x2, _, cross in edges) / area
        latitude = sum((y1 + y2) * cross for _, y1, _, y2, cross in edges) / area
        folium.Marker(
            [latitude, longitude],
            icon=folium.DivIcon(
                html=feature["properties"]["name"], class_name=class_name, icon_size=(60, 16), icon_anchor=(30, 8)
            ),
            interactive=False,
            keyboard=False,
        ).add_to(seoul)
