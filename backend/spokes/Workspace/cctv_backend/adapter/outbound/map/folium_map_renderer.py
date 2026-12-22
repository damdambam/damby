import json
from pathlib import Path

from branca.colormap import LinearColormap
from branca.element import Element
import folium
import pandas as pd

from backend.spokes.Workspace.cctv_backend.app.service.ports.output.map_renderer import MapRenderer
from backend.spokes.Workspace.cctv_backend.domain.entities.seoul_model import SeoulModel
from backend.spokes.Workspace.cctv_backend.domain.value_objects.map_metric import MapMetric

GEO_FILE = Path(__file__).resolve().parents[3] / "data" / "geo_data" / "seoul.json"

METRIC_LABELS: dict[MapMetric, str] = {
    "cctv_count": "CCTV 설치 (2025년)",
    "occurrence_count": "범죄 발생 (2021년)",
    "arrest_count": "범죄 검거 (2021년)",
    "population_count": "인구 (2025년)",
}
ALLOCATION_KEY = "new_cctv_count"
# 화면의 유리 배경이 비치도록 지도 배경을 투명하게 한다.
MAP_STYLE = """
<style>
  html, body, body .leaflet-container { background: transparent; font-family: "Noto Sans KR", "Malgun Gothic", sans-serif; }
  .leaflet-interactive:focus { outline: none; }
  .district-label { color: #1c1c22; font-size: 11px; font-weight: 600; text-align: center; white-space: nowrap; }
  .district-label.on-dark { color: #fff; }
  @media (max-width: 480px) { .district-label { font-size: 8px; } }
  .leaflet-tooltip.district-tooltip { border: 3px solid #1c1c22; border-radius: 0; padding: 8px 12px; color: #1c1c22;
    font-size: 12px; box-shadow: 4px 4px 0 0 #1c1c22; }
  .leaflet-tooltip.district-tooltip::before { display: none; }
  .leaflet-bar, .leaflet-bar a { border-radius: 0 !important; }
  .leaflet-bar { border: 2px solid #1c1c22 !important; box-shadow: 2px 2px 0 0 #1c1c22 !important; }
</style>
"""


class FoliumMapRenderer(MapRenderer):
    def render(
        self,
        districts: list[SeoulModel],
        metric: MapMetric,
        colors: list[str],
        allocation: dict[str, int] | None = None,
    ) -> str:
        labels: dict[str, str] = dict(METRIC_LABELS)
        data = pd.DataFrame(
            [{"district": seoul.district, **{key: getattr(seoul, key) for key in METRIC_LABELS}} for seoul in districts]
        ).set_index("district")
        if allocation is not None:
            labels = {ALLOCATION_KEY: "신규 CCTV 배분", **labels}
            data[ALLOCATION_KEY] = pd.Series(allocation)
        geo = json.loads(GEO_FILE.read_text(encoding="utf-8"))
        for feature in geo["features"]:
            row = data.loc[feature["properties"]["name"]]
            feature["properties"].update({key: f"{int(row[key]):,}" for key in labels})

        values = data[ALLOCATION_KEY if allocation is not None else metric]
        # 모든 구 값이 같아도(균등 배분) 색 범위가 0이 되지 않게 한다.
        colormap = LinearColormap(colors, vmin=values.min(), vmax=max(values.max(), values.min() + 1))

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
                fields=["name", *labels],
                aliases=["자치구", *labels.values()],
                class_name="district-tooltip",
            ),
        ).add_to(seoul)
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
