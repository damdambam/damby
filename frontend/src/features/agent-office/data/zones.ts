import type { Tile } from "../domain/agent";
import type { OfficeZone } from "../domain/zone";

const tiles = (...points: [col: number, row: number][]): Tile[] => points.map(([col, row]) => ({ col, row }));

// 구역 추가 = 여기에 객체 하나. 전체 지도는 21x21 타일이고 임시 배경의 바닥색도 이 값으로 그립니다.
// slots는 앞에서부터 채웁니다. 이름표가 겹치지 않도록 서로 떨어진 타일만 적습니다.
export const ZONES: OfficeZone[] = [
  {
    id: "producer",
    name: "프로듀서실",
    floor: "office-carpet-green",
    range: { col: 0, row: 0, cols: 7, rows: 7 },
    slots: tiles([4, 4], [4, 1], [1, 5], [6, 1], [6, 4]),
  },
  {
    id: "cafe",
    name: "카페",
    floor: "grass-600",
    range: { col: 0, row: 7, cols: 7, rows: 7 },
    slots: tiles([4, 9], [1, 12], [1, 8], [3, 13], [6, 7], [4, 7]),
  },
  {
    id: "gallery",
    name: "갤러리",
    floor: "grass-600",
    range: { col: 0, row: 14, cols: 7, rows: 7 },
    slots: tiles([3, 20], [3, 16], [6, 17], [6, 20], [5, 14], [6, 15]),
  },
  {
    id: "meeting",
    name: "회의실",
    floor: "office-floor",
    range: { col: 7, row: 7, cols: 7, rows: 7 },
    slots: tiles([7, 10], [8, 13], [12, 8], [12, 13], [10, 7], [13, 10], [8, 7]),
  },
  {
    id: "market",
    name: "중고거래 장터",
    floor: "office-tile",
    range: { col: 7, row: 0, cols: 7, rows: 7 },
    slots: tiles([8, 1], [12, 2], [8, 5], [13, 4], [10, 1], [10, 5]),
  },
  {
    id: "mailroom",
    name: "우편실",
    floor: "office-tile",
    range: { col: 14, row: 0, cols: 7, rows: 7 },
    slots: tiles([16, 4], [19, 1], [20, 4], [16, 1], [14, 6], [20, 2]),
  },
  {
    id: "studio",
    name: "디자인 스튜디오",
    floor: "office-floor",
    range: { col: 14, row: 7, cols: 7, rows: 7 },
    slots: tiles([16, 10], [16, 7], [18, 11], [18, 8], [18, 13]),
  },
  {
    id: "gaming",
    name: "게임룸",
    floor: "office-carpet-navy",
    range: { col: 7, row: 14, cols: 7, rows: 7 },
    slots: tiles([11, 18], [13, 20], [10, 15], [13, 14], [11, 16]),
  },
  {
    id: "lobby",
    name: "로비",
    floor: "office-floor",
    range: { col: 14, row: 14, cols: 7, rows: 7 },
    slots: tiles([15, 15], [20, 14], [16, 16], [14, 17], [18, 14]),
  },
];
