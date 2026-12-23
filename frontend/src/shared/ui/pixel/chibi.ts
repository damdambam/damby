import type { PaletteColor } from "./palette";

export type PixelGrid = (PaletteColor | null)[][];

export type ChibiLook = {
  hair: PaletteColor;
  shirt: PaletteColor;
  pants: PaletteColor;
  hairStyle: "short" | "long" | "bun" | "cap" | "straw";
  placard?: boolean; // 이름 첫 글자를 적을 팻말
};

export const CHIBI_WIDTH = 32;
export const CHIBI_HEIGHT = 48;

// 2등신 치비 한 프레임. frame 1은 다리를 뺀 몸 전체가 1px 내려갑니다.
export function drawChibi({ hair, shirt, pants, hairStyle, placard }: ChibiLook, frame: 0 | 1): PixelGrid {
  const grid: PixelGrid = Array.from({ length: CHIBI_HEIGHT }, () => Array<PaletteColor | null>(CHIBI_WIDTH).fill(null));
  const fill = (x: number, y: number, width: number, height: number, color: PaletteColor) => {
    for (let row = y; row < y + height; row++) for (let col = x; col < x + width; col++) grid[row][col] = color;
  };
  const up = (x: number, y: number, width: number, height: number, color: PaletteColor) => fill(x, y + frame, width, height, color);

  fill(12, 41, 3, 5, pants);
  fill(17, 41, 3, 5, pants);
  up(11, 31, 10, 10, shirt);
  up(9, 32, 2, 6, shirt);
  up(21, 32, 2, 6, shirt);
  up(9, 38, 2, 2, "office-wall");
  up(21, 38, 2, 2, "office-wall");

  // 뒷머리 → 얼굴 → 앞머리
  if (hairStyle === "long") up(5, 14, 22, 22, hair);
  up(8, 13, 16, 18, "office-wall");
  up(7, 15, 18, 14, "office-wall");
  up(9, 7, 14, 2, hair);
  up(7, 9, 18, 3, hair);
  up(6, 12, 20, 6, hair);
  up(5, 14, 3, hairStyle === "short" ? 10 : 13, hair);
  up(24, 14, 3, hairStyle === "short" ? 10 : 13, hair);
  up(9, 18, 3, 2, hair);
  up(13, 18, 5, 1, hair);
  up(20, 18, 3, 3, hair);
  if (hairStyle === "bun") {
    up(12, 2, 8, 5, hair);
    up(13, 1, 6, 1, hair);
  }
  if (hairStyle === "cap") {
    up(8, 5, 16, 3, shirt);
    up(6, 8, 20, 5, shirt);
    up(4, 13, 24, 2, "ink");
  }
  if (hairStyle === "straw") {
    up(9, 4, 14, 4, "sand-300");
    up(8, 8, 16, 2, "roof-500");
    up(2, 10, 28, 2, "sand-300");
    up(3, 12, 26, 1, "sand-500");
  }
  up(11, 23, 1, 2, "ink");
  up(20, 23, 1, 2, "ink");
  up(9, 26, 1, 1, "roof-500");
  up(22, 26, 1, 1, "roof-500");
  if (placard) {
    up(9, 30, 14, 13, "ink");
    up(10, 31, 12, 11, "paper");
  }

  // 외곽선 1px
  return grid.map((line, y) =>
    line.map((color, x) =>
      color ?? (line[x - 1] || line[x + 1] || grid[y - 1]?.[x] || grid[y + 1]?.[x] ? "ink" : null),
    ),
  );
}
