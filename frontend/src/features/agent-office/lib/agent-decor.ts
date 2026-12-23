import type { PaletteColor } from "@/src/shared/ui/pixel/palette";
import { FACES, type Decor, type Drawable, type Painter } from "./draw-office";
import { toScreen } from "./iso";

function drawFurniture(p: Painter): Drawable[] {
  const items: Drawable[] = [];
  const add = (depth: number, draw: () => void) => items.push({ depth, draw });

  // producer: 책장, 가죽 의자, 큰 원목 책상
  add(1, () => {
    p.box(0.1, 0.9, 0.8, 4, 34, FACES.wood);
    p.box(0.9, 0.1, 4, 0.8, 34, FACES.wood);
    p.books("right", 0.95, 4.9, 34, 0.9);
    // 왼쪽 책장은 col 0.9 면이 보입니다.
    p.books("left", 0.95, 4.9, 34, 0.9);
  });
  add(4, () => {
    p.chair(1.6, 1.6, ["roof-700", "roof-700", "roof-500"], "col");
    p.box(2.4, 1.6, 1, 2.6, 11, FACES.wood);
    p.box(1.6, 3.2, 1.8, 1, 11, FACES.wood);
    p.box(2.7, 2.2, 0.4, 0.5, 2, FACES.white, 11);
  });

  // cafe: 커피머신 조리대, 책장
  add(9, () => {
    p.box(0.1, 7.5, 0.7, 2.6, 30, FACES.wood);
    p.books("left", 7.5, 10.1, 30, 0.8);
  });
  add(12, () => {
    p.box(0.1, 10.4, 0.9, 3, 12, FACES.wood);
    p.box(0.2, 11.6, 0.6, 1, 11, FACES.metal, 12);
    p.box(0.3, 10.7, 0.4, 0.5, 6, ["sand-300", "wood-500", "wood-500"], 12);
  });

  // gallery: 벽 액자들, 화이트보드
  add(0, () => {
    const frames: [number, number, number, number, PaletteColor, PaletteColor][] = [
      [14.6, 15.6, 22, 34, "sea-300", "grass-600"],
      [14.6, 15.6, 9, 19, "sand-300", "roof-500"],
      [16.1, 18.3, 12, 32, "sea-300", "grass-400"],
      [18.8, 19.8, 14, 27, "paper", "sea-700"],
    ];
    for (const [from, to, low, high, sky, land] of frames) {
      p.onWall("left", from, to, low, high, "wood-700");
      p.onWall("left", from + 0.12, to - 0.12, low + 2, high - 2, sky);
      p.onWall("left", from + 0.12, to - 0.12, low + 2, low + (high - low) * 0.45, land);
    }
  });
  add(17.5, () => {
    p.box(1.4, 14.7, 0.15, 2.2, 20, FACES.white, 8);
    for (const row of [14.8, 16.7]) p.box(1.4, row, 0.12, 0.12, 8, FACES.metal);
  });

  // meeting: 보라 의자 6개와 흰 원탁
  for (const [col, row] of [[9.3, 8.9], [10.6, 8.5], [8.6, 10.6]]) add(17, () => p.chair(col, row, FACES.purple, "none"));
  add(20, () => {
    const { x, y } = toScreen(10.5, 10.5);
    p.rect(x - 4, y - 8, 8, 10, "office-tile");
    p.ellipse(x, y - 9, 29, 15, "ink");
    p.ellipse(x, y - 9, 28, 14, "office-tile");
    p.ellipse(x, y - 11, 28, 14, "paper");
    p.plant(10.1, 10.1);
  });
  for (const [col, row] of [[11.9, 9.6], [9.8, 11.9], [11.6, 11.4]]) add(24, () => p.chair(col, row, FACES.purple, "none"));

  add(33.5, () => p.plant(20.3, 13.2, true));

  // market: 복사기, 서류함
  add(10, () => {
    p.box(9.2, 0.2, 1.3, 1, 20, FACES.metal);
    p.box(9.4, 0.3, 0.9, 0.7, 4, FACES.dark, 20);
  });
  for (const col of [10.8, 11.7, 12.6])
    add(12, () => {
      p.box(col, 0.2, 0.8, 0.8, 24, FACES.metal);
      for (const low of [3, 10, 17]) p.onWall("left", 0.3, 0.9, low, low + 5, "paper", col + 0.8);
      for (const low of [5, 12, 19]) p.onWall("right", col + 0.25, col + 0.55, low, low + 1, "ink", 1);
    });

  // mailroom: 택배 선반
  add(15.5, () => {
    p.box(14.6, 0.2, 3.2, 0.8, 32, FACES.metal);
    for (const low of [3, 13, 23]) {
      p.onWall("right", 14.7, 17.7, low, low + 8, "ink", 1);
      for (const col of [14.8, 15.8, 16.8]) {
        p.onWall("right", col, col + 0.8, low, low + 6, "wood-300", 1);
        p.onWall("right", col + 0.3, col + 0.5, low, low + 6, "sand-300", 1);
      }
    }
  });

  // studio: 이젤과 그림, 책상과 모니터
  add(27, () => {
    p.box(17.2, 8, 0.15, 1.6, 18, FACES.wood, 8);
    p.onWall("left", 8.15, 9.45, 10, 24, "sea-300", 17.35);
    p.onWall("left", 8.15, 9.45, 10, 16, "grass-600", 17.35);
    for (const row of [8.1, 9.4]) p.box(17.2, row, 0.12, 0.12, 8, FACES.wood);
  });
  add(31, () => p.desk(19.4, 9.2, 1.2, 3, FACES.wood, 2));
  add(30, () => p.chair(18.4, 10.6, FACES.dark));

  // gaming: 듀얼 모니터 PC 책상 2개
  for (const row of [14.7, 17.6]) {
    add(7.4 + row + 1, () => p.desk(7.5, row, 1.2, 2.5, FACES.white, 2));
    add(9 + row + 1.2, () => p.chair(9, row + 0.9, FACES.dark));
  }

  // lobby: 안내 데스크, 남색 소파 2개, 낮은 테이블
  add(33.5, () => {
    p.box(15.6, 17.1, 1.8, 0.8, 13, FACES.cream);
    p.box(17.1, 15.6, 0.8, 2.3, 13, FACES.cream);
    p.box(17.3, 16.4, 0.15, 0.8, 9, FACES.dark, 13);
  });
  add(36, () => {
    p.box(18.4, 15.4, 2, 0.35, 15, FACES.navy);
    p.box(18.4, 15.7, 2, 0.8, 8, FACES.navy);
  });
  add(36.1, () => {
    p.box(15.4, 18.4, 0.35, 2, 15, FACES.navy);
    p.box(15.7, 18.4, 0.8, 2, 8, FACES.navy);
  });
  add(38, () => {
    p.box(18.5, 18.5, 1.3, 1.3, 7, FACES.wood);
    p.plant(19.1, 19.1);
  });
  return items;
}

export const AGENT_DECOR: Decor = {
  rugs: [
    [8.2, 8.2, 4.6, 4.6, "office-rug-purple"],
    [18, 18, 2.6, 2.6, "office-carpet-navy"],
    [17.5, 8.5, 3.3, 4.5, "office-carpet-navy"],
    [0.6, 0.6, 5.8, 5.8, "office-carpet-green"],
  ],
  drawFurniture,
};
