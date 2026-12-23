import type { SVGProps } from "react";
import type { PixelGrid } from "./chibi";
import type { PaletteColor } from "./palette";
import { PixelPaths } from "./pixel-svg";

const SIZE = 16;
const COLORS: Record<string, PaletteColor> = {
  K: "ink", P: "paper", R: "roof-500", r: "roof-700", W: "wood-500", w: "wood-700", L: "wood-300",
  S: "sea-500", s: "sea-700", C: "sea-300", Y: "sand-300", y: "sand-500", T: "office-tile",
};

export type PixelIconProps = SVGProps<SVGSVGElement> & { scale?: 1 | 2 | 3 };

// 16x16 원본 아이콘을 정수배(기본 x2)로 그리는 래퍼. rows의 글자 하나가 한 칸이고 "."은 투명입니다.
export function PixelIcon({ rows, scale = 2, ...props }: PixelIconProps & { rows: readonly string[] }) {
  const grid: PixelGrid = rows.map((row) => [...row].map((cell) => COLORS[cell] ?? null));
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={SIZE * scale}
      height={SIZE * scale}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <PixelPaths grid={grid} />
    </svg>
  );
}
