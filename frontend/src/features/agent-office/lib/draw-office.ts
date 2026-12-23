import type { PixelGrid } from "@/src/shared/ui/pixel/chibi";
import type { PaletteColor } from "@/src/shared/ui/pixel/palette";
import type { OfficeZone } from "../domain/zone";
import { MAP_HEIGHT, MAP_WIDTH, toScreen } from "./iso";

// 진짜 그림(public/office/background.png)이 오기 전까지 쓰는 임시 배경입니다.
// 아이소메트릭 도형을 688x400 격자에 한 칸씩 칠하므로 정수배로 키워도 경계가 또렷합니다.

type Point = { x: number; y: number };
export type Faces = [top: PaletteColor, left: PaletteColor, right: PaletteColor];

// 구역 안을 채우는 그림. depth(col + row)가 작은 것부터 그립니다.
export type Drawable = { depth: number; draw: () => void };
export type Rug = [col: number, row: number, cols: number, rows: number, color: PaletteColor];
export type Decor = { rugs: Rug[]; drawFurniture: (painter: Painter) => Drawable[] };

const SIZE = 21;
const WALL_HEIGHT = 40;
const PARTITION_HEIGHT = 12;
export const FACES = {
  wood: ["wood-300", "wood-700", "wood-500"],
  white: ["paper", "office-wall", "office-tile"],
  metal: ["paper", "office-tile", "office-tile"],
  dark: ["office-carpet-navy", "ink", "ink"],
  navy: ["sea-700", "office-carpet-navy", "office-carpet-navy"],
  purple: ["office-rug-purple", "office-rug-purple", "roof-700"],
  cream: ["paper", "office-wall", "sand-300"],
} satisfies Record<string, Faces>;

export class Painter {
  readonly grid: PixelGrid = Array.from({ length: MAP_HEIGHT }, () => Array<PaletteColor | null>(MAP_WIDTH).fill(null));

  dot(x: number, y: number, color: PaletteColor) {
    const [col, row] = [Math.round(x), Math.round(y)];
    if (row >= 0 && row < MAP_HEIGHT && col >= 0 && col < MAP_WIDTH) this.grid[row][col] = color;
  }

  rect(x: number, y: number, width: number, height: number, color: PaletteColor) {
    for (let row = 0; row < height; row++) for (let col = 0; col < width; col++) this.dot(x + col, y + row, color);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, color: PaletteColor) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) this.dot(cx + x, cy + y, color);
  }

  polygon(points: Point[], color: PaletteColor) {
    const ys = points.map(({ y }) => y);
    for (let row = Math.floor(Math.min(...ys)); row < Math.max(...ys); row++) {
      const y = row + 0.5;
      const cuts: number[] = [];
      points.forEach((a, i) => {
        const b = points[(i + 1) % points.length];
        if (a.y <= y !== b.y <= y) cuts.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) for (let x = Math.ceil(cuts[i] - 0.5); x + 0.5 < cuts[i + 1]; x++) this.dot(x, row, color);
    }
  }

  line(a: Point, b: Point, color: PaletteColor) {
    const steps = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), 1);
    for (let i = 0; i <= steps; i++) this.dot(Math.floor(a.x + ((b.x - a.x) * i) / steps), Math.floor(a.y + ((b.y - a.y) * i) / steps), color);
  }

  floor(col: number, row: number, cols: number, rows: number, color: PaletteColor) {
    this.polygon([toScreen(col, row), toScreen(col + cols, row), toScreen(col + cols, row + rows), toScreen(col, row + rows)], color);
  }

  // 바닥에서 z만큼 뜬 높이 height의 직육면체
  box(col: number, row: number, cols: number, rows: number, height: number, [top, left, right]: Faces, z = 0) {
    const at = (c: number, r: number, h: number) => {
      const { x, y } = toScreen(c, r);
      return { x, y: y - z - h };
    };
    const back = at(col, row, height);
    const east = at(col + cols, row, height);
    const front = at(col + cols, row + rows, height);
    const west = at(col, row + rows, height);
    const down = (point: Point) => ({ x: point.x, y: point.y + height });
    this.polygon([west, front, down(front), down(west)], left);
    this.polygon([front, east, down(east), down(front)], right);
    this.polygon([back, east, front, west], top);
    for (const [a, b] of [[back, east], [east, front], [front, west], [west, back], [west, down(west)], [front, down(front)], [east, down(east)], [down(west), down(front)], [down(front), down(east)]])
      this.line(a, b, "ink");
  }

  // 벽면에 붙은 사각형. side "right"는 col 방향(오른쪽 위 벽), "left"는 row 방향(왼쪽 위 벽)
  onWall(side: "left" | "right", from: number, to: number, low: number, high: number, color: PaletteColor, offset = 0) {
    const at = (along: number, h: number) => {
      const { x, y } = side === "right" ? toScreen(along, offset) : toScreen(offset, along);
      return { x, y: y - h };
    };
    this.polygon([at(from, high), at(to, high), at(to, low), at(from, low)], color);
  }

  plant(col: number, row: number, large = false) {
    const { x, y } = toScreen(col, row);
    const lift = large ? 20 : 10;
    this.rect(x - 4, y - 7, 9, 7, "ink");
    this.rect(x - 3, y - 6, 7, 5, "paper");
    this.rect(x + 2, y - 6, 2, 5, "office-tile");
    if (large) this.rect(x - 1, y - 16, 2, 10, "wood-700");
    const radius = large ? 9 : 6;
    this.ellipse(x, y - lift - 4, radius + 1, radius + 1, "office-carpet-green");
    this.ellipse(x, y - lift - 4, radius, radius, "grass-600");
    for (const [dx, dy] of [[-3, -3], [2, -5], [3, 1], [-2, 2], [-5, 0]]) this.rect(x + dx, y - lift - 4 + dy, 2, 2, "grass-400");
  }

  books(side: "left" | "right", from: number, to: number, height: number, offset: number) {
    const colors: PaletteColor[] = ["roof-700", "sea-700", "grass-600", "sand-500", "office-rug-purple", "roof-500"];
    for (let shelf = 4; shelf + 7 < height; shelf += 10) {
      this.onWall(side, from + 0.12, to - 0.12, shelf, shelf + 8, "ink", offset);
      for (let i = 0, at = from + 0.18; at + 0.14 < to - 0.12; at += 0.16, i++) this.onWall(side, at, at + 0.13, shelf, shelf + 5 + (i % 3), colors[(i * 5 + shelf) % colors.length], offset);
    }
  }

  desk(col: number, row: number, cols: number, rows: number, faces: Faces, monitors: number) {
    this.box(col, row, cols, rows, 10, faces);
    for (let i = 0; i < monitors; i++) {
      const at = row + 0.25 + (i * rows) / monitors;
      this.box(col + 0.3, at, 0.15, 0.95, 10, FACES.dark, 12);
      const { x, y } = toScreen(col + 0.45, at + 0.95);
      this.polygon([{ x: x + 1, y: y - 20 }, { x: x + 14, y: y - 26 }, { x: x + 14, y: y - 19 }, { x: x + 1, y: y - 13 }], "sea-300");
    }
  }

  chair(col: number, row: number, faces: Faces, back: "col" | "row" | "none" = "none") {
    this.box(col, row, 0.7, 0.7, 6, faces);
    if (back === "col") this.box(col - 0.1, row, 0.15, 0.7, 14, faces);
    if (back === "row") this.box(col, row - 0.1, 0.7, 0.15, 14, faces);
  }
}

function drawShell(p: Painter, zones: OfficeZone[]) {
  // 바깥 벽 두께 8px: 바닥 판을 아래로 8px 늘려 받침을 만듭니다.
  const [top, right, bottom, left] = [toScreen(0, 0), toScreen(SIZE, 0), toScreen(SIZE, SIZE), toScreen(0, SIZE)];
  const down = ({ x, y }: Point, by: number) => ({ x, y: y + by });
  p.polygon([left, bottom, down(bottom, 8), down(left, 8)], "wood-300");
  p.polygon([bottom, right, down(right, 8), down(bottom, 8)], "wood-500");
  p.floor(0, 0, SIZE, SIZE, "office-floor");
  for (let row = 0.5; row < SIZE; row += 0.5) p.line(toScreen(0, row), toScreen(SIZE, row), row % 1 ? "office-floor" : "sand-500");
  for (const { floor, range } of zones) if (floor !== "office-floor") p.floor(range.col, range.row, range.cols, range.rows, floor);
  // 회색 타일 바닥에는 줄눈을 넣습니다.
  for (const { floor, range } of zones) {
    if (floor !== "office-tile") continue;
    for (let i = 0; i <= range.cols; i++) p.line(toScreen(range.col + i, range.row), toScreen(range.col + i, range.row + range.rows), "paper");
    for (let i = 0; i <= range.rows; i++) p.line(toScreen(range.col, range.row + i), toScreen(range.col + range.cols, range.row + i), "paper");
  }

  // 뒤쪽 두 벽과 창문 띠
  const up = ({ x, y }: Point) => ({ x, y: y - WALL_HEIGHT });
  p.polygon([up(left), up(top), top, left], "office-wall");
  p.polygon([up(top), up(right), right, top], "office-wall");
  for (const [a, b] of [[left, top], [top, right]]) {
    for (let i = 0; i < 8; i++) p.line({ x: a.x, y: up(a).y - i }, { x: b.x, y: up(b).y - i }, i === 7 ? "wood-700" : "paper");
    p.line(up(a), up(b), "wood-300");
    p.line(down(a, -1), down(b, -1), "wood-300");
  }
  for (const side of ["left", "right"] as const) {
    p.onWall(side, 7.4, 13.6, 24, 37, "wood-300");
    for (let at = 7.6; at < 13; at += 1.5) {
      p.onWall(side, at, at + 1.3, 26, 35, "sea-300");
      p.onWall(side, at + 0.2, at + 0.4, 27, 34, "paper");
    }
  }
}

function drawPartitions(p: Painter): Drawable[] {
  const items: Drawable[] = [];
  const thick = 0.35;
  for (const line of [7, 14]) {
    for (const [from, to] of [[0, 2], [5, 9], [12, 16], [19, SIZE]]) {
      items.push({ depth: line + (from + to) / 2, draw: () => p.box(from, line - thick / 2, to - from, thick, PARTITION_HEIGHT, FACES.cream) });
      items.push({ depth: line + (from + to) / 2, draw: () => p.box(line - thick / 2, from, thick, to - from, PARTITION_HEIGHT, FACES.cream) });
      for (const end of [from, to]) {
        if (end === 0 || end === SIZE) continue;
        items.push({ depth: line + end + 0.3, draw: () => p.plant(end, line + 0.1) });
        items.push({ depth: line + end + 0.3, draw: () => p.plant(line + 0.1, end) });
      }
    }
  }
  return items;
}

export function drawOffice(zones: OfficeZone[], { rugs, drawFurniture }: Decor): PixelGrid {
  const p = new Painter();
  drawShell(p, zones);

  // 러그: 테두리 한 줄(sand-500)
  for (const [col, row, cols, rows, color] of rugs) {
    p.floor(col, row, cols, rows, "sand-500");
    p.floor(col + 0.15, row + 0.15, cols - 0.3, rows - 0.3, color);
  }

  const largePlants = [[0.7, 6.3], [6.3, 0.7], [0.7, 20.2], [20.2, 0.7], [13.3, 0.7]];
  const items = [
    ...drawFurniture(p),
    ...drawPartitions(p),
    ...largePlants.map(([col, row]) => ({ depth: col + row, draw: () => p.plant(col, row, true) })),
  ];
  items.sort((a, b) => a.depth - b.depth).forEach(({ draw }) => draw());
  return p.grid;
}
