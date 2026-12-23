import type { PaletteColor } from "@/src/shared/ui/pixel/palette";
import { FACES, type Decor, type Drawable, type Faces, type Painter } from "@/src/features/agent-office/lib/draw-office";
import { toScreen } from "@/src/features/agent-office/lib/iso";

const ROOF: Faces = ["roof-500", "roof-700", "roof-500"];
const SEA: Faces = ["sea-300", "sea-700", "sea-500"];
const GRASS: Faces = ["grass-400", "grass-600", "grass-600"];

function drawBall(p: Painter, x: number, y: number, radius: number, color: PaletteColor, light: PaletteColor) {
  p.ellipse(x, y, radius + 1, radius + 1, "ink");
  p.ellipse(x, y, radius, radius, color);
  p.rect(x - Math.ceil(radius / 2), y - Math.ceil(radius / 2), 2, 2, light);
}

function drawPawn(p: Painter, col: number, row: number, lift: number, color: PaletteColor, light: PaletteColor) {
  const { x, y } = toScreen(col, row);
  p.polygon([{ x: x - 1, y: y - lift - 12 }, { x: x + 2, y: y - lift - 12 }, { x: x + 7, y: y - lift + 1 }, { x: x - 6, y: y - lift + 1 }], "ink");
  p.polygon([{ x: x - 1, y: y - lift - 11 }, { x: x + 2, y: y - lift - 11 }, { x: x + 5, y: y - lift }, { x: x - 4, y: y - lift }], color);
  drawBall(p, x, y - lift - 13, 4, color, light);
}

function drawFurniture(p: Painter): Drawable[] {
  const items: Drawable[] = [];
  const add = (depth: number, draw: () => void) => items.push({ depth, draw });

  // 사주팔자: 네 기둥
  add(3, () => {
    p.box(0.7, 0.7, 4.3, 1.5, 4, FACES.wood);
    ([SEA, ROOF, FACES.wood, GRASS] as const).forEach((faces, i) => {
      const col = 0.9 + i * 1;
      p.box(col, 1, 0.8, 0.8, 30, faces, 4);
      for (const low of [12, 22]) p.onWall("right", col + 0.2, col + 0.6, low, low + 5, "paper", 1.8);
    });
  });

  // 성격 유형: 여러 색의 말이 놓인 긴 탁자
  add(11, () => {
    p.box(0.9, 7.9, 1.3, 3.8, 8, FACES.wood);
    drawPawn(p, 1.5, 8.5, 8, "sea-500", "sea-300");
    drawPawn(p, 1.5, 9.4, 8, "roof-500", "paper");
    drawPawn(p, 1.5, 10.3, 8, "sand-500", "paper");
    drawPawn(p, 1.5, 11.2, 8, "office-rug-purple", "roof-500");
  });

  // 궁합: 하트 표지판과 2인용 소파
  add(12, () => {
    const { x, y } = toScreen(11.5, 1.2);
    p.rect(x - 2, y - 14, 4, 14, "ink");
    p.rect(x - 1, y - 14, 2, 13, "wood-300");
    for (const [size, color] of [[9, "ink"], [8, "roof-500"]] as const) {
      p.ellipse(x - 5, y - 20, size - 2, size - 2, color);
      p.ellipse(x + 5, y - 20, size - 2, size - 2, color);
      p.polygon([{ x: x - 4 - size, y: y - 18 }, { x: x + 4 + size, y: y - 18 }, { x, y: y - 14 + size }], color);
    }
  });
  add(10, () => {
    p.box(7.9, 0.9, 2.8, 0.4, 16, ROOF);
    p.box(7.9, 1.3, 2.8, 1, 8, ROOF);
    p.box(8.1, 1.4, 0.7, 0.3, 6, FACES.white, 8);
    p.box(9.7, 1.4, 0.7, 0.3, 6, FACES.white, 8);
  });

  // 타로: 카드 세 장을 펼친 탁자와 수정구슬
  add(19, () => {
    p.box(0.9, 15, 1.7, 3.2, 10, FACES.purple);
    p.floor(1.2, 15.2, 1.2, 0.1, "sand-500");
    (["sea-700", "roof-500", "sand-300"] as const).forEach((color, i) => {
      const row = 15.9 + i * 0.75;
      const [a, b, c, d] = [toScreen(1.1, row), toScreen(2, row), toScreen(2, row + 0.55), toScreen(1.1, row + 0.55)];
      p.polygon([a, b, c, d].map(({ x, y }) => ({ x, y: y - 10 })), color);
    });
    const { x, y } = toScreen(1.6, 15.4);
    drawBall(p, x, y - 16, 6, "sea-500", "paper");
  });

  // 꿈 해몽: 침대와 달 조명
  add(19, () => {
    p.box(7.9, 7.9, 0.3, 2.4, 18, FACES.wood);
    p.box(8.2, 7.9, 3, 2.4, 7, SEA);
    p.box(8.3, 8.1, 0.8, 2, 3, FACES.white, 7);
  });
  add(20, () => {
    const { x, y } = toScreen(8.2, 11.4);
    p.rect(x - 1, y - 24, 2, 24, "ink");
    p.rect(x - 5, y - 1, 11, 2, "ink");
    p.ellipse(x, y - 29, 8, 8, "ink");
    p.ellipse(x, y - 29, 7, 7, "sand-300");
    p.ellipse(x + 4, y - 31, 5, 5, "ink");
  });

  // 별자리: 받침 위의 행성과 별이 있는 벽
  add(14, () => {
    for (const [col, height] of [[15, 26], [16.4, 18], [18, 28], [19.4, 16]]) {
      const { x, y } = toScreen(col, 0);
      p.rect(x - 1, y - height - 2, 2, 6, "sand-500");
      p.rect(x - 3, y - height, 6, 2, "sand-500");
    }
  });
  add(18, () => {
    p.box(15.2, 1, 1.4, 1.4, 12, FACES.wood);
    const { x, y } = toScreen(15.9, 1.7);
    drawBall(p, x, y - 24, 10, "roof-500", "sand-300");
    for (let step = -16; step <= 16; step++) p.rect(x + step, y - 24 - Math.round(step / 4), 1, 2, "sand-300");
  });

  // 수비학: 숫자 칠판과 책상
  add(23, () => {
    p.box(7.8, 16.7, 0.2, 3.4, 26, ["wood-300", "wood-700", "office-carpet-green"], 6);
    const { x, y } = toScreen(8, 18.4);
    // 1 2 3을 3x5 칸 숫자로 씁니다.
    ["010110010010111", "111001111100111", "111001111001111"].forEach((digit, i) => {
      [...digit].forEach((cell, at) => {
        if (cell === "1") p.rect(x + 14 - 5 + (i - 1) * 12 + (at % 3) * 2 - 9, y - 22 - (i - 1) * 6 + Math.floor(at / 3) * 2, 2, 2, "paper");
      });
    });
    for (const row of [16.8, 19.8]) p.box(7.8, row, 0.15, 0.15, 6, FACES.wood);
  });

  // 직업 유형: 갈림길 표지판과 서류 가방
  add(24, () => {
    const { x, y } = toScreen(15.6, 8.4);
    p.rect(x - 2, y - 46, 5, 46, "ink");
    p.rect(x - 1, y - 45, 3, 44, "wood-300");
    (["roof-500", "sea-500", "sand-300"] as const).forEach((color, i) => {
      const top = y - 42 + i * 11;
      const side = i % 2 ? -1 : 1;
      p.polygon([{ x: x - 13 * side, y: top }, { x: x + 13 * side, y: top }, { x: x + 19 * side, y: top + 4.5 }, { x: x + 13 * side, y: top + 9 }, { x: x - 13 * side, y: top + 9 }], "ink");
      p.polygon([{ x: x - 12 * side, y: top + 1 }, { x: x + 12 * side, y: top + 1 }, { x: x + 17 * side, y: top + 4.5 }, { x: x + 12 * side, y: top + 8 }, { x: x - 12 * side, y: top + 8 }], color);
    });
  });
  add(26, () => {
    p.box(16.8, 8, 0.6, 1.4, 10, FACES.wood);
    p.box(17, 8.5, 0.2, 0.4, 3, FACES.dark, 10);
  });

  // 성격 탐색: 전신 거울과 의자
  add(31, () => {
    p.box(15, 15, 0.3, 2.2, 36, ["sand-300", "wood-700", "sand-500"]);
    p.onWall("left", 15.2, 17, 4, 32, "sea-300", 15.3);
    p.onWall("left", 15.5, 15.8, 8, 28, "paper", 15.3);
  });
  add(32, () => p.chair(16.9, 14.9, FACES.purple, "row"));
  return items;
}

export const PERSONA_DECOR: Decor = {
  rugs: [
    [2.4, 2.8, 3.4, 3.2, "roof-700"],
    [2.8, 9.4, 3.2, 3.4, "sand-300"],
    [9.6, 2.8, 3.4, 3.2, "roof-500"],
    [2.8, 16.4, 3.2, 3.4, "office-carpet-navy"],
    [9.8, 10.4, 3.4, 2.8, "sea-700"],
    [16.8, 2.8, 3.2, 3.2, "office-rug-purple"],
    [9.6, 16.4, 3.4, 3.2, "sea-500"],
    [17, 10, 3.2, 3.2, "wood-500"],
    [17, 17, 3.2, 3.2, "office-rug-purple"],
  ],
  drawFurniture,
};
