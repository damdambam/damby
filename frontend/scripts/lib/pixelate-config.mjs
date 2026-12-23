// 이미지별 변환 설정. shape는 원본 좌표계의 SVG 윤곽, colors는 어두운색 → 밝은색 순서의 팔레트 이름입니다.
const WOOD = ["wood-700", "wood-500", "wood-300"];
const LIGHT_WOOD = ["wood-500", "wood-300"];
const WHITE = ["sand-500", "sand-300", "sand-100", "paper"];
const GOLD = ["sand-500", "sand-300"];
const SEA = ["sea-700", "sea-500", "sea-300"];
const ICE = ["sea-700", "sea-500", "sea-300", "paper"];
const ROOF = ["roof-700", "roof-500"];
const GRASS = ["grass-600", "grass-400"];

const rect = (x, y, right, bottom, r = 0) => `<rect x="${x}" y="${y}" width="${right - x}" height="${bottom - y}" rx="${r}"/>`;
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const ellipse = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const poly = (points) => `<polygon points="${points}"/>`;
const path = (d, extra = "") => `<path d="${d}" ${extra}/>`;
const ellipsePath = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const ring = (x, y, [rx, ry], [ix, iy], extra) => path(ellipsePath(x, y, rx, ry) + ellipsePath(x, y, ix, iy), extra);
const star = (x, y, r) =>
  poly(Array.from({ length: 10 }, (_, i) => {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const reach = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(angle) * reach).toFixed(2)},${(y + Math.sin(angle) * reach).toFixed(2)}`;
  }).join(" "));
const pawn = (x, headY, r, bodyY, bottom, half) =>
  circle(x, headY, r) + poly(`${x - r * 0.6},${bodyY - 6} ${x + r * 0.6},${bodyY - 6} ${x + half},${bottom - 4} ${x + half - 2},${bottom} ${x - half + 2},${bottom} ${x - half},${bottom - 4}`);

const CARD = [96, 96];

export const IMAGES = [
  {
    id: "glass-arch", subject: "아치 모양 문", kind: "hero", canvas: CARD, status: "auto",
    parts: [{ shape: path("M121 110V68a39.5 40 0 0 1 79 0V110H176V70a16.5 18 0 0 0 -33 0V110Z"), colors: WOOD }],
  },
  {
    id: "glass-cctv", subject: "CCTV 카메라와 지도 핀", kind: "hero", canvas: [160, 80], status: "auto",
    parts: [
      { shape: circle(95, 45, 14) + poly("83,51 97,73 107,51"), colors: ROOF },
      { shape: circle(113, 77, 9) + circle(227, 77, 7), colors: SEA },
      { shape: poly("181,36 191,36 191,70 199,72 199,76 173,76 173,72 183,70 183,42 181,42"), colors: LIGHT_WOOD },
      { shape: poly("132,27 187,16 186,24 184,40 155,48 141,47 139,33"), colors: WHITE },
    ],
  },
  {
    id: "glass-iceberg", subject: "얼음 덩어리(빙산)", kind: "card", canvas: CARD, status: "auto",
    parts: [{
      shape: poly("39,27 52,32 62,38 70,45 76,54 84,53 90,58 94,66 101,76 101,86 88,89 77,93 60,92 33,91 20,82 14,80 16,70 18,50 30,37"),
      colors: ICE,
    }],
  },
  {
    id: "glass-lifebuoy", subject: "구명튜브", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: ring(60.5, 72, [46, 51], [17, 20]), colors: ROOF },
      { shape: poly("50,22 67,21 68,45 65,53 57,53 53,42") + poly("14,62 40,65 45,77 14,83") + poly("107,61 107,82 77,76 77,69") + poly("57,89 67,89 71,124 53,124"), colors: ["sand-300", "sand-100", "paper"] },
    ],
  },
  {
    id: "glass-orb", subject: "수정구슬과 초승달", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: ellipse(100, 94, 23, 12), colors: WOOD },
      { shape: path("M163 74A17 19 0 1 0 156 106A24 24 0 0 1 163 74Z"), colors: GOLD },
      { shape: circle(52.5, 98, 10), colors: ROOF },
      { shape: ellipse(100, 53, 30, 31), colors: SEA },
    ],
  },
  {
    id: "glass-rings", subject: "서로 걸린 고리 두 개", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: circle(35, 204, 17), colors: SEA },
      { shape: ring(89, 108, [50, 56], [25, 30]), colors: ["wood-300", ...GOLD, "sand-100"] },
      { shape: ring(121, 150, [46, 63], [17, 30], 'transform="rotate(-15 121 150)"'), colors: ROOF },
    ],
  },
  {
    id: "glass-ship", subject: "타이타닉 배", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: [53, 72, 90, 107].map((x) => poly(`${x},44 ${x + 8},43 ${x + 15},70 ${x + 4},70`)).join(""), colors: LIGHT_WOOD },
      { shape: poly("48,69 122,68 122,78 48,80") + poly("34,78 130,76 130,88 100,91 38,92"), colors: ["sand-300", "sand-100", "paper"] },
      { shape: poly("13,88 40,91 100,90 150,81 149,100 140,110 90,121 40,124 14,121"), colors: WOOD },
    ],
  },
  {
    id: "persona-career", subject: "서류 가방과 갈림길 표지판", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: rect(96, 4, 103, 86), colors: LIGHT_WOOD },
      { shape: poly("89,13 118,13 125,20 118,27 89,27"), colors: ROOF },
      { shape: poly("84,29 114,29 114,44 84,44 76,37"), colors: ["sea-700", "sea-500"] },
      { shape: poly("87,46 117,46 123,53 117,60 87,60"), colors: GRASS },
      { shape: path("M37 38H60V52H37ZM41 42V49H56V42Z"), colors: GOLD },
      { shape: rect(20, 49, 77, 88), colors: [...WOOD, "sand-300"] },
    ],
  },
  {
    id: "persona-compatibility", subject: "겹쳐진 하트 두 개", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: path("M104 80L76 60C70 48 76 39 84 38C91 37 94 40 95 42C98 36 105 33 112 35C121 38 123 48 119 57Z"), colors: SEA },
      { shape: path("M50 77L33 52C26 35 36 22 47 22C54 22 59 26 60 29C64 26 76 25 83 33C91 42 89 50 84 55Z"), colors: ROOF },
    ],
  },
  {
    id: "persona-dream", subject: "초승달과 구름", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: star(33, 34, 7) + star(112, 30, 9), colors: GOLD },
      { shape: path("M83 12A27 27 0 1 0 101 51A25 22 0 0 1 83 12Z"), colors: GOLD },
      { shape: circle(105, 72, 9) + circle(118, 76, 9) + circle(130, 80, 7) + rect(95, 77, 134, 87), colors: SEA },
      { shape: circle(37, 77, 13) + circle(50, 71, 15) + circle(71, 76, 13) + circle(89, 79, 9) + rect(36, 76, 92, 90, 4), colors: ["sand-300", "sand-100", "paper"] },
    ],
  },
  {
    id: "persona-four-pillars", subject: "사주팔자 네 기둥 패", kind: "card", canvas: CARD, status: "redraw-needed",
    parts: [
      { shape: rect(18, 76, 132, 91), colors: LIGHT_WOOD },
      { shape: rect(26, 21, 50, 76), colors: ["sea-700", "paper"] },
      { shape: rect(50, 21, 75, 76), colors: ["roof-700", "paper"] },
      { shape: rect(75, 21, 100, 76), colors: ["wood-700", "paper"] },
      { shape: rect(100, 21, 124, 76), colors: ["grass-600", "paper"] },
    ],
  },
  {
    id: "persona-numerology", subject: "숫자 구슬", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: ellipse(75, 88, 32, 7), colors: LIGHT_WOOD },
      { shape: ring(75.5, 41, [34, 34], [31, 31]), colors: GOLD },
      { shape: [[75.5, 9], [98, 18], [43, 41], [53, 64]].map(([x, y]) => circle(x, y, 7)).join(""), colors: ROOF },
      { shape: [[54, 18], [108, 41], [98, 64], [75.5, 73]].map(([x, y]) => circle(x, y, 7)).join(""), colors: SEA },
      { shape: circle(75.5, 41, 16.5), colors: ["office-rug-purple", "office-rug-purple", "paper"] },
    ],
  },
  {
    id: "persona-personality", subject: "여러 색의 말", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: pawn(35, 47, 9, 60, 87, 16), colors: SEA },
      { shape: pawn(115, 47, 9, 60, 87, 16), colors: GRASS },
      { shape: pawn(75, 39, 11, 56, 89, 18), colors: ["office-rug-purple", "roof-700"] },
      { shape: pawn(50, 62, 8, 73, 95, 14), colors: ROOF },
      { shape: pawn(101, 62, 8, 73, 95, 14), colors: GOLD },
    ],
  },
  {
    id: "persona-self-discovery", subject: "거울 앞의 말과 말풍선", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: rect(78, 78, 120, 89), colors: LIGHT_WOOD },
      { shape: rect(77, 5, 118, 80, 9), colors: GOLD },
      { shape: rect(82, 9, 114, 75, 6), colors: SEA },
      { shape: rect(51, 10, 80, 31, 3), colors: ["roof-700", "paper"] },
      { shape: pawn(47.5, 47, 10, 58, 92, 18), colors: ROOF },
    ],
  },
  {
    id: "persona-tarot", subject: "타로 카드 세 장", kind: "card", canvas: CARD, status: "auto",
    parts: [
      { shape: poly("20,25 51,21 58,75 27,77"), colors: ["sea-700", "sea-500", "paper"] },
      { shape: poly("96,20 129,25 123,77 91,77"), colors: ["wood-700", "wood-500", "sand-300"] },
      { shape: rect(57, 20, 93, 79), colors: ["office-rug-purple", "roof-700", "paper"] },
    ],
  },
  {
    id: "persona-zodiac", subject: "별자리 원판과 행성", kind: "card", canvas: CARD, status: "redraw-needed",
    parts: [
      { shape: rect(50, 78, 100, 90), colors: LIGHT_WOOD },
      { shape: ring(75, 43, [37, 37], [23, 23]), colors: ["sea-700", "sea-700", "sea-500"] },
      { shape: circle(75, 43, 12.5), colors: ROOF },
      { shape: ring(75, 44, [20, 7], [16, 4], 'transform="rotate(-20 75 44)"'), colors: ["sand-300", "paper"] },
    ],
  },
];
