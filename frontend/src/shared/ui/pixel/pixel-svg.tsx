import type { PixelGrid } from "./chibi";
import { PALETTE, type PaletteColor } from "./palette";

// 색마다 가로로 이어진 칸을 묶어 <path> 하나로 만듭니다. 모든 좌표가 정수라 확대해도 흐려지지 않습니다.
export function gridPaths(grid: PixelGrid): { color: string; d: string }[] {
  const paths = new Map<PaletteColor, string>();
  grid.forEach((line, y) => {
    for (let x = 0; x < line.length; ) {
      const color = line[x];
      let end = x + 1;
      while (end < line.length && line[end] === color) end++;
      if (color) paths.set(color, `${paths.get(color) ?? ""}M${x} ${y}h${end - x}v1h${x - end}z`);
      x = end;
    }
  });
  return [...paths].map(([color, d]) => ({ color: PALETTE[color], d }));
}

export function PixelPaths({ grid }: { grid: PixelGrid }) {
  return gridPaths(grid).map(({ color, d }) => <path key={color} fill={color} d={d} />);
}
