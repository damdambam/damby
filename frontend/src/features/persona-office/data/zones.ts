import type { OfficeZone } from "@/src/features/agent-office/domain/zone";
import type { PaletteColor } from "@/src/shared/ui/pixel/palette";

const ROOM_SIZE = 7;
// 방마다 같은 자리에 섭니다. 첫 자리는 가구 앞 가운데입니다.
const SLOTS: [col: number, row: number][] = [[4, 4], [1, 5], [5, 1], [6, 3], [3, 6]];

const room = (id: string, name: string, floor: PaletteColor, col: number, row: number): OfficeZone => ({
  id,
  name,
  floor,
  range: { col, row, cols: ROOM_SIZE, rows: ROOM_SIZE },
  slots: SLOTS.map(([slotCol, slotRow]) => ({ col: col + slotCol, row: row + slotRow })),
});

// 팀원은 이 순서대로 방에 한 명씩 배치됩니다.
export const PERSONA_ZONES: OfficeZone[] = [
  room("four-pillars", "사주팔자 방", "office-floor", 0, 0),
  room("personality", "성격 유형 방", "grass-600", 0, 7),
  room("compatibility", "궁합 방", "office-wall", 7, 0),
  room("tarot", "타로 방", "office-rug-purple", 0, 14),
  room("dream", "꿈 해몽 방", "office-carpet-navy", 7, 7),
  room("zodiac", "별자리 방", "office-carpet-navy", 14, 0),
  room("numerology", "수비학 방", "office-tile", 7, 14),
  room("career", "직업 유형 방", "office-carpet-green", 14, 7),
  room("self-discovery", "성격 탐색 방", "office-floor", 14, 14),
];
