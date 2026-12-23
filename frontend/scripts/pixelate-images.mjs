// 3D 렌더 원본(public/_original/images)을 팔레트 색 픽셀 그림(public/pixel)으로 바꿉니다.
// 사용법: npm run pixelate — 같은 원본이면 항상 같은 결과가 나옵니다.
// manifest.json에서 status가 "final"인 그림은 덮어쓰지 않고 검사만 합니다.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { PALETTE, rgb } from "./lib/palette.mjs";
import { IMAGES } from "./lib/pixelate-config.mjs";

const SOURCE = new URL("../public/_original/images/", import.meta.url);
const OUTPUT = new URL("../public/pixel/", import.meta.url);
const MANIFEST = new URL("manifest.json", OUTPUT);
const BACKGROUND_DELTA_E = 12;
const MAX_COLORS = 16;
const MAX_SIZE = { card: 96, hero: 160 };
const SHADOW_ALPHA = Math.round(255 * 0.3);

function toLab(r, g, b) {
  const [lr, lg, lb] = [r, g, b].map((v) => (v / 255 > 0.04045 ? ((v / 255 + 0.055) / 1.055) ** 2.4 : v / 255 / 12.92));
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * lr + 0.3576 * lg + 0.1805 * lb) / 0.95047);
  const y = f(0.2126 * lr + 0.7152 * lg + 0.0722 * lb);
  const z = f((0.0193 * lr + 0.1192 * lg + 0.9505 * lb) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

// 부위(parts)마다 SVG 윤곽을 그려 픽셀별 부위 번호(0 = 물체 아님)를 만듭니다. 뒤에 적은 부위가 위에 옵니다.
async function partMap(parts, width, height) {
  const map = new Uint8Array(width * height);
  for (const [index, { shape }] of parts.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" shape-rendering="crispEdges" fill-rule="evenodd">${shape}</svg>`;
    const mask = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer();
    for (let i = 0; i < map.length; i++) if (mask[i * 4 + 3] > 127) map[i] = index + 1;
  }
  return map;
}

// a) 네 모서리에서 시작해 바탕색과 비슷한(ΔE 12 이하) 픽셀을 지웁니다. 물체 윤곽 안쪽은 건드리지 않습니다.
//    커튼·받침대처럼 모서리 색과 달라 남는 바탕 조각은 물체 윤곽 밖이므로 함께 지웁니다.
function removeBackground(lab, map, width, height) {
  const background = new Uint8Array(width * height);
  for (const corner of [0, width - 1, (height - 1) * width, height * width - 1]) {
    const visited = new Uint8Array(width * height);
    const stack = [corner];
    while (stack.length) {
      const i = stack.pop();
      if (visited[i] || map[i]) continue;
      visited[i] = 1;
      if (Math.hypot(...lab[i].map((v, axis) => v - lab[corner][axis])) > BACKGROUND_DELTA_E) continue;
      background[i] = 1;
      const x = i % width;
      if (x > 0) stack.push(i - 1);
      if (x < width - 1) stack.push(i + 1);
      if (i >= width) stack.push(i - width);
      if (i < width * (height - 1)) stack.push(i + width);
    }
  }
  return background.map((removed, i) => (removed || !map[i] ? 1 : 0));
}

// b) 평균 방식 축소: 목표 픽셀에 들어오는 원본 픽셀의 밝기를 평균 내고, 가장 넓은 부위를 그 픽셀의 부위로 정합니다.
function shrink(lab, map, removed, width, height, limit) {
  let [left, top, right, bottom] = [width, height, 0, 0];
  removed.forEach((gone, i) => {
    if (gone) return;
    const x = i % width;
    const y = Math.floor(i / width);
    [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(bottom, y + 1)];
  });
  const ratio = Math.max(1, (right - left) / limit, (bottom - top) / limit);
  const w = Math.floor((right - left) / ratio);
  const h = Math.floor((bottom - top) / ratio);
  const pixels = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sums = new Map();
      let area = 0;
      for (let sy = Math.floor(top + y * ratio); sy < Math.min(bottom, top + (y + 1) * ratio); sy++) {
        for (let sx = Math.floor(left + x * ratio); sx < Math.min(right, left + (x + 1) * ratio); sx++) {
          const cover =
            (Math.min(sx + 1, left + (x + 1) * ratio) - Math.max(sx, left + x * ratio)) *
            (Math.min(sy + 1, top + (y + 1) * ratio) - Math.max(sy, top + y * ratio));
          const i = sy * width + sx;
          area += cover;
          const part = removed[i] ? 0 : map[i];
          const sum = sums.get(part) ?? { cover: 0, light: 0 };
          sums.set(part, { cover: sum.cover + cover, light: sum.light + lab[i][0] * cover });
        }
      }
      const empty = sums.get(0)?.cover ?? 0;
      sums.delete(0);
      const [part, sum] = [...sums].sort((a, b) => b[1].cover - a[1].cover)[0] ?? [];
      pixels.push(sum && empty <= area / 2 ? { part, light: sum.light / sum.cover } : null);
    }
  }
  return { pixels, w, h };
}

// c) 원본은 전체가 옅은 회색이라 색만 비교하면 모두 흰색이 됩니다.
//    부위마다 정한 재질 색(어두운색 → 밝은색) 중 원본 밝기 순서에 가장 가까운 색을 고릅니다. 디더링은 없습니다.
function paint(pixels, parts) {
  const ranges = parts.map((_, index) => {
    const lights = pixels.filter((p) => p?.part === index + 1).map((p) => p.light).sort((a, b) => a - b);
    const at = (q) => lights[Math.round((lights.length - 1) * q)] ?? 0;
    return [at(0.03), at(0.97)];
  });
  return pixels.map((pixel) => {
    if (!pixel) return null;
    const { colors } = parts[pixel.part - 1];
    const [low, high] = ranges[pixel.part - 1];
    const level = high - low < 1 ? 0.5 : (pixel.light - low) / (high - low);
    return colors[Math.min(colors.length - 1, Math.max(0, Math.floor(level * colors.length)))];
  });
}

async function convert({ id, kind, canvas, parts }) {
  const { data, info } = await sharp(fileURLToPath(new URL(`${id}.png`, SOURCE)))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const lab = Array.from({ length: width * height }, (_, i) => toLab(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]));
  const map = await partMap(parts, width, height);
  const [canvasWidth, canvasHeight] = canvas;
  // 외곽선 좌우 1px과 아래 그림자 2px 자리를 남깁니다.
  const small = shrink(lab, map, removeBackground(lab, map, width, height), width, height, Math.min(MAX_SIZE[kind], canvasWidth) - 4);
  const colors = paint(small.pixels, parts);

  const out = Buffer.alloc(canvasWidth * canvasHeight * 4);
  const offsetX = Math.floor((canvasWidth - small.w) / 2);
  const offsetY = canvasHeight - small.h - 3; // 물체가 그림 맨 아래(바닥선)에 서게 합니다.
  if (offsetY < 1) throw new Error(`${id}: 캔버스 높이가 모자랍니다.`);
  const put = (x, y, color, alpha = 255) => out.set([...rgb(color), alpha], (y * canvasWidth + x) * 4);
  const filled = (x, y) => x >= 0 && y >= 0 && x < small.w && y < small.h && colors[y * small.w + x] !== null;

  // e) 바닥 그림자: 번짐 없는 2px 높이 타원 (물체보다 먼저 그려 뒤에 깔립니다)
  let [baseLeft, baseRight] = [small.w, 0];
  for (let y = Math.floor(small.h * 0.8); y < small.h; y++)
    for (let x = 0; x < small.w; x++) if (filled(x, y)) [baseLeft, baseRight] = [Math.min(baseLeft, x), Math.max(baseRight, x)];
  for (let x = baseLeft - 1; x <= baseRight + 1; x++) {
    put(offsetX + x, canvasHeight - 2, "wood-700", SHADOW_ALPHA);
    if (x > baseLeft + 2 && x < baseRight - 2) put(offsetX + x, canvasHeight - 1, "wood-700", SHADOW_ALPHA);
  }
  // d) 외곽선 1px
  for (let y = -1; y <= small.h; y++) {
    for (let x = -1; x <= small.w; x++) {
      if (filled(x, y)) put(offsetX + x, offsetY + y, colors[y * small.w + x]);
      else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) put(offsetX + x, offsetY + y, "ink");
    }
  }
  await sharp(out, { raw: { width: canvasWidth, height: canvasHeight, channels: 4 } }).png().toFile(filePath(id));
}

const filePath = (id) => fileURLToPath(new URL(`${id}.png`, OUTPUT));

// 팔레트 밖의 색이나 16색 초과가 있으면 실패합니다.
async function verify(id) {
  const allowed = new Set(Object.values(PALETTE).map((hex) => parseInt(hex.slice(1), 16)));
  const used = new Set();
  const { data } = await sharp(filePath(id)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) if (data[i + 3]) used.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
  const outside = [...used].filter((color) => !allowed.has(color));
  if (outside.length) throw new Error(`${id}: 팔레트에 없는 색 ${outside.length}개`);
  if (used.size > MAX_COLORS) throw new Error(`${id}: ${used.size}색 (최대 ${MAX_COLORS}색)`);
  return used.size;
}

const prompt = (subject, [width, height]) =>
  `pixel art, ${subject}, single object centered, transparent background, ${width}x${height} sprite, ` +
  "cozy beach village game style, 1px dark brown outline #3B2A20, flat shading with 2 tones, " +
  "limited palette: #FBF0C9 #F2D78C #5EC8F2 #2E9BE0 #D9A066 #7A4A26 #E0565B #8CC56A #FFFDF6, " +
  "no gradient, no blur, no anti-aliasing, no text";

await mkdir(OUTPUT, { recursive: true });
const previous = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, "utf8")) : [];
const manifest = [];
for (const image of IMAGES) {
  const status = previous.find(({ id }) => id === image.id)?.status === "final" ? "final" : image.status;
  if (status !== "final") await convert(image);
  console.log(`${image.id}: ${await verify(image.id)}색 (${status})`);
  const { id, subject, canvas } = image;
  manifest.push({ id, path: `/pixel/${id}.png`, subject, size: canvas.join("x"), status, prompt: prompt(subject, canvas) });
}
await writeFile(MANIFEST, `[\n${manifest.map((entry) => `  ${JSON.stringify(entry)}`).join(",\n")}\n]\n`);
console.log("PIXELATE_OK");
