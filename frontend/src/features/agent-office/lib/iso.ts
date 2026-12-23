import type { Tile } from "../domain/agent";

// 원본(x1) 기준 치수. 화면에서는 CSS 변수 --s(정수)만큼 곱합니다.
export const MAP_WIDTH = 688;
export const MAP_HEIGHT = 400;
export const TILE_WIDTH = 32;
export const TILE_HEIGHT = 16;
// 바닥 마름모의 맨 위 꼭짓점
export const FLOOR_TOP = { x: 344, y: 52 };

// 바닥 위의 점(타일 단위 실수 좌표)을 화면 좌표로 바꿉니다. 타일 중심은 +0.5입니다.
export function toScreen(col: number, row: number): { x: number; y: number } {
  return {
    x: ((col - row) * TILE_WIDTH) / 2 + FLOOR_TOP.x,
    y: ((col + row) * TILE_HEIGHT) / 2 + FLOOR_TOP.y,
  };
}

export const tileCenter = ({ col, row }: Tile) => toScreen(col + 0.5, row + 0.5);

// 아래쪽 캐릭터가 위쪽 캐릭터를 가립니다.
export const tileZIndex = ({ col, row }: Tile) => (col + row) * 10;
