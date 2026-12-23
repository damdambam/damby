// 진짜 그림이 준비되기 전까지 쓰는 마을 그림(public/town)과 사무실 오브젝트를 팔레트 색으로 그립니다.
// 사용법: npm run draw:town — 이미 있는 파일은 건드리지 않습니다. 다시 그리려면 -- --force 를 붙입니다.
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { drawChibi } from "../src/shared/ui/pixel/chibi.ts";
import { rgb } from "./lib/palette.mjs";

const FORCE = process.argv.includes("--force");

class Canvas {
  constructor(width, height) {
    [this.width, this.height] = [width, height];
    this.cells = Array.from({ length: height }, () => Array(width).fill(null));
  }
  dot(x, y, color) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.cells[y][x] = color;
    return this;
  }
  rect(x, y, width, height, color) {
    for (let row = y; row < y + height; row++) for (let col = x; col < x + width; col++) this.dot(col, row, color);
    return this;
  }
  box(x, y, width, height, color, line = "ink") {
    return this.rect(x, y, width, height, line).rect(x + 1, y + 1, width - 2, height - 2, color);
  }
  ellipse(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) this.dot(x, y, color);
    return this;
  }
  paste(cells, dx, dy) {
    cells.forEach((line, y) => line.forEach((color, x) => color && this.dot(x + dx, y + dy, color)));
    return this;
  }
  outline(color = "ink") {
    const { cells } = this;
    this.cells = cells.map((line, y) =>
      line.map((cell, x) => cell ?? (line[x - 1] || line[x + 1] || cells[y - 1]?.[x] || cells[y + 1]?.[x] ? color : null)),
    );
    return this;
  }
  async save(path) {
    const file = fileURLToPath(new URL(`../public/${path}`, import.meta.url));
    if (existsSync(file) && !FORCE) return console.log(`${path}: 이미 있어 건너뜀`);
    const data = Buffer.alloc(this.width * this.height * 4);
    this.cells.flat().forEach((color, i) => color && data.set([...rgb(color), 255], i * 4));
    await mkdir(dirname(file), { recursive: true });
    await sharp(data, { raw: { width: this.width, height: this.height, channels: 4 } }).png().toFile(file);
    console.log(path);
  }
}

// 나무판: 위아래 결과 못이 있는 판자
function plank(canvas, x, y, width, height, color = "wood-300") {
  canvas.box(x, y, width, height, color).rect(x + 1, y + height - 2, width - 2, 1, "wood-500");
  canvas.rect(x + 4, y + Math.floor(height / 2) - 1, Math.floor(width / 3), 1, "wood-500");
  return canvas.rect(x + Math.floor(width / 2) + 2, y + Math.floor(height / 2), Math.floor(width / 3), 1, "wood-500");
}

function sand() {
  const canvas = new Canvas(64, 64).rect(0, 0, 64, 64, "sand-100");
  for (const [x, y] of [[6, 9], [27, 3], [49, 17], [15, 33], [38, 41], [58, 50], [9, 56], [30, 60]]) canvas.rect(x, y, 2, 1, "sand-300");
  return canvas;
}

function wave(shift) {
  const canvas = new Canvas(32, 32).rect(0, 0, 32, 32, "sea-300");
  // 그물처럼 이어지는 물결 무늬 (타일 경계에서 이어지도록 나머지 연산을 씁니다)
  const dot = (x, y) => canvas.dot((x + 32 + shift) % 32, (y + 32) % 32, "sea-500");
  for (let x = 0; x < 16; x++) {
    const rise = [0, 0, 0, 1, 1, 2, 3, 3, 3, 3, 2, 1, 1, 0, 0, 0][x];
    for (const [ox, oy] of [[0, 4], [16, 4], [8, 12], [24, 12], [0, 20], [16, 20], [8, 28], [24, 28]]) dot(ox + x, oy + rise);
  }
  return canvas;
}

function shore() {
  // 64x16 타일: 8px 폭 계단으로 오르내리는 모래, 그 끝에 sand-500 테두리와 흰 물거품
  const canvas = new Canvas(64, 16);
  [8, 4, 8, 10, 6, 10, 6, 4].forEach((depth, i) => {
    canvas.rect(i * 8, 0, 8, depth, "sand-100").rect(i * 8, depth - 3, 8, 3, "sand-500").rect(i * 8, depth, 8, 1, "paper");
  });
  return canvas;
}

function house() {
  const canvas = new Canvas(144, 176);
  // 본체 벽
  canvas.box(4, 64, 136, 100, "wood-300");
  for (let y = 72; y < 160; y += 12) {
    canvas.rect(5, y, 134, 1, "wood-500");
    for (let x = (y / 12) % 2 ? 18 : 34; x < 138; x += 32) canvas.rect(x, y - 11, 1, 11, "wood-500");
  }
  canvas.rect(5, 160, 134, 3, "wood-500");
  // 앞면(박공 아래 벽)
  canvas.box(16, 92, 112, 44, "wood-500");
  for (let x = 24; x < 126; x += 8) canvas.rect(x, 93, 1, 42, "wood-700");
  // 창문
  for (const x of [26, 102]) canvas.box(x, 106, 16, 16, "sea-300").rect(x + 7, 107, 2, 14, "wood-700").rect(x + 1, 113, 14, 2, "wood-700").rect(x + 2, 108, 3, 2, "paper");
  // 문
  canvas.box(56, 104, 32, 40, "wood-700").box(60, 108, 24, 36, "ink");
  // 지붕: 가운데가 높은 박공. 벽돌 무늬 기와
  for (let x = 0; x < 72; x++) {
    const top = 58 - Math.floor(x * 0.72);
    const height = 48;
    for (const col of [x, 143 - x]) {
      for (let y = 0; y < height; y++) {
        const edge = y < 1 || y > height - 2 || x === 0;
        const row = Math.floor(y / 8);
        const seam = y % 8 === 7 || (x + row * 8) % 16 === 0;
        canvas.dot(col, top + y, edge ? "ink" : y > height - 5 ? "roof-700" : seam ? "roof-700" : "roof-500");
      }
    }
  }
  // 박공 안쪽 벽과 간판
  for (let x = 0; x < 52; x++) {
    const top = 58 - Math.floor((71 - x) * 0.72) + 48;
    for (const col of [71 - x, 72 + x]) for (let y = top; y < 93; y++) canvas.dot(col, y, y % 8 === 0 ? "wood-500" : "wood-300");
  }
  canvas.box(60, 72, 24, 18, "wood-500").box(63, 75, 18, 12, "ink").rect(71, 77, 2, 8, "sand-300").rect(73, 77, 3, 1, "sand-300").rect(75, 78, 1, 2, "sand-300").rect(69, 81, 7, 1, "sand-300");
  // 굴뚝
  canvas.box(100, 4, 24, 40, "office-tile").rect(101, 5, 22, 8, "ink").rect(103, 7, 18, 5, "wood-700");
  for (let y = 18; y < 43; y += 8) canvas.rect(101, y, 22, 1, "ink").rect(y % 16 ? 108 : 114, y, 1, 8, "ink");
  // 데크와 계단
  for (let y = 144; y < 172; y += 9) plank(canvas, 40, y, 64, 10);
  canvas.box(4, 162, 28, 7, "wood-300").box(6, 168, 24, 7, "wood-500");
  return canvas;
}

function bridge() {
  const canvas = new Canvas(64, 128);
  for (const x of [6, 48]) canvas.box(x, 104, 10, 22, "wood-500").rect(x + 1, 120, 8, 3, "grass-600").rect(x + 1, 123, 8, 2, "sea-700");
  for (let y = 0; y < 100; y += 14) plank(canvas, 0, y, 64, 15);
  return canvas.rect(0, 112, 64, 1, "ink").rect(1, 106, 62, 6, "wood-700").rect(0, 106, 1, 6, "ink").rect(63, 106, 1, 6, "ink");
}

function boat() {
  const canvas = new Canvas(96, 48);
  const hull = (inset, color, dy = 0) => {
    for (let x = inset; x < 96 - inset; x++) {
      const nose = x < 32 ? Math.floor(((32 - x) / 32) ** 2 * 16) : 0;
      canvas.rect(x, 6 + inset + nose + dy, 1, Math.max(0, 32 - inset * 2 - nose * 2), color);
    }
  };
  hull(1, "ink", 4);
  hull(2, "wood-700", 4);
  hull(1, "ink");
  hull(2, "wood-300");
  hull(6, "ink");
  hull(7, "wood-500");
  for (const y of [18, 24]) canvas.rect(22, y, 66, 1, "wood-700");
  canvas.box(36, 12, 8, 20, "wood-300").box(64, 12, 8, 20, "wood-300");
  for (const x of [38, 56, 74]) canvas.rect(x, 39, 8, 2, "grass-600");
  return canvas.rect(30, 42, 62, 1, "paper").rect(20, 40, 10, 1, "paper");
}

function mailbox() {
  const canvas = new Canvas(32, 48);
  canvas.box(12, 32, 8, 12, "paper").box(7, 41, 18, 6, "wood-500");
  canvas.box(3, 16, 26, 17, "paper").ellipse(16, 25, 5, 5, "ink").ellipse(16, 25, 4, 4, "office-tile");
  for (let y = 0; y < 14; y++) canvas.rect(15 - y - 1, 3 + y, 2 * y + 4, 1, "ink").rect(15 - y, 3 + y, 2 * y + 2, 1, y > 11 ? "roof-700" : "roof-500");
  return canvas.rect(2, 17, 28, 2, "roof-700").rect(1, 19, 30, 1, "ink").rect(15, 4, 1, 13, "roof-700");
}

function grass() {
  const canvas = new Canvas(96, 128).rect(2, 2, 92, 78, "grass-400").rect(46, 80, 48, 46, "grass-400");
  for (let i = 0; i < 96; i += 6) {
    canvas.rect(i, 0, 3, 2, "grass-400").rect(0, i < 78 ? i : 0, 2, 3, "grass-400").rect(94, i, 2, 3, "grass-400");
    if (i < 46) canvas.rect(i, 80, 3, 2, "grass-400");
    else canvas.rect(i, 126, 3, 2, "grass-400");
  }
  canvas.outline("grass-600");
  const sprout = (x, y) => canvas.rect(x + 5, y + 3, 2, 6, "grass-600").rect(x, y, 5, 3, "grass-600").rect(x + 7, y, 5, 3, "grass-600").rect(x + 1, y + 1, 3, 1, "grass-400").rect(x + 8, y + 1, 3, 1, "grass-400").rect(x + 2, y + 9, 8, 1, "wood-500");
  for (const [x, y] of [[12, 14], [40, 20], [70, 12], [16, 50], [44, 54], [72, 46], [62, 82], [74, 104]]) sprout(x, y);
  for (const [x, y] of [[30, 38], [60, 36], [8, 34], [84, 70], [54, 110]]) canvas.rect(x, y, 2, 1, "grass-600");
  return canvas;
}

function crate() {
  const canvas = new Canvas(32, 32).box(0, 0, 32, 20, "wood-300").box(0, 19, 32, 13, "wood-500").rect(1, 25, 30, 1, "wood-700");
  for (const [x, y] of [[3, 3], [27, 3], [3, 15], [27, 15]]) canvas.rect(x, y, 2, 2, "ink");
  for (const x of [11, 21]) canvas.rect(x, 20, 1, 5, "wood-700").rect(x - 5, 26, 1, 5, "wood-700");
  return canvas.rect(8, 9, 14, 1, "wood-500");
}

const jar = () =>
  new Canvas(16, 16).ellipse(8, 10, 6, 5, "wood-500").rect(4, 2, 8, 3, "wood-300").rect(5, 3, 6, 1, "wood-700").rect(3, 9, 10, 2, "grass-600").rect(4, 7, 2, 2, "wood-300").outline();

const chicken = () =>
  new Canvas(16, 16).rect(4, 4, 5, 5, "paper").rect(3, 8, 10, 4, "paper").rect(11, 6, 3, 3, "paper").rect(4, 12, 8, 1, "office-tile").rect(5, 1, 3, 2, "roof-500").rect(2, 6, 2, 1, "sand-500").rect(4, 7, 1, 2, "roof-500").rect(6, 13, 1, 2, "sand-500").rect(9, 13, 1, 2, "sand-500").outline().rect(5, 5, 1, 2, "ink");

const post = () => new Canvas(16, 32).box(1, 1, 14, 26, "wood-500").rect(2, 2, 12, 5, "wood-300").rect(2, 18, 12, 3, "grass-600").rect(2, 21, 12, 5, "sea-700").rect(0, 21, 16, 1, "paper");

const sheet = (look) => new Canvas(64, 48).paste(drawChibi(look, 0), 0, 0).paste(drawChibi(look, 1), 32, 0);

const rod = () => {
  // 낚싯대와 물에 닿은 줄
  const canvas = new Canvas(16, 56).rect(7, 0, 2, 26, "wood-700").rect(6, 0, 1, 26, "ink").rect(7, 26, 1, 22, "paper");
  return canvas.rect(3, 50, 9, 1, "paper").rect(1, 47, 2, 3, "paper").rect(12, 47, 2, 3, "paper").rect(6, 46, 3, 3, "roof-500");
};

// 사무실 오브젝트 (32x48, 2프레임 시트)
const twice = (draw) => new Canvas(64, 48).paste(draw(), 0, 0).paste(draw(), 32, 0);
const postbox = () =>
  new Canvas(32, 48).box(7, 42, 18, 5, "roof-700").box(8, 12, 16, 31, "roof-500").box(6, 6, 20, 8, "roof-500").rect(9, 4, 14, 2, "roof-500").rect(9, 3, 14, 1, "ink").rect(11, 17, 10, 2, "ink").rect(11, 22, 10, 8, "paper").rect(13, 24, 6, 1, "wood-700").rect(13, 27, 6, 1, "wood-700").rect(22, 15, 1, 27, "roof-700").cells;
const board = () => {
  const canvas = new Canvas(32, 48).box(4, 34, 4, 13, "wood-500").box(24, 34, 4, 13, "wood-500").box(0, 10, 32, 26, "wood-500").box(3, 13, 26, 20, "sand-300", "wood-700");
  return canvas.box(5, 15, 9, 8, "paper", "wood-700").box(17, 16, 10, 7, "sea-300", "wood-700").box(7, 25, 8, 6, "grass-400", "wood-700").box(18, 25, 8, 6, "paper", "wood-700").cells;
};

await sand().save("town/sand.png");
await wave(0).save("town/wave-1.png");
await wave(4).save("town/wave-2.png");
await shore().save("town/shore.png");
await house().save("town/house.png");
await bridge().save("town/bridge.png");
await boat().save("town/boat.png");
await mailbox().save("town/mailbox.png");
await grass().save("town/grass.png");
await crate().save("town/crate.png");
await jar().save("town/jar.png");
await chicken().save("town/chicken.png");
await post().save("town/post.png");
await rod().save("town/rod.png");
await sheet({ hair: "ink", shirt: "paper", pants: "office-carpet-navy", hairStyle: "straw" }).save("town/damdap.png");
await sheet({ hair: "roof-500", shirt: "sand-300", pants: "office-rug-purple", hairStyle: "straw" }).save("town/fisher.png");
await twice(postbox).save("office/agents/mailbox.png");
await twice(board).save("office/agents/trade-board.png");
