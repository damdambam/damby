import { gridPaths } from "@/src/shared/ui/pixel/pixel-svg";
import type { OfficeZone } from "../domain/zone";
import { drawOffice, type Decor } from "./draw-office";
import { MAP_HEIGHT, MAP_WIDTH } from "./iso";

// 구역 데이터로 그린 임시 배경 SVG
export function createBackgroundResponse(zones: OfficeZone[], decor: Decor) {
  const paths = gridPaths(drawOffice(zones, decor)).map(({ color, d }) => `<path fill="${color}" d="${d}"/>`).join("");
  return new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" shape-rendering="crispEdges">${paths}</svg>`,
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
