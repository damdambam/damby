import type { OfficeEntity, PlacedEntity, Tile } from "./agent";
import type { PaletteColor } from "@/src/shared/ui/pixel/palette";

export type OfficeZone = {
  id: string;
  name: string;
  floor: PaletteColor;
  range: Tile & { cols: number; rows: number };
  slots: Tile[]; // 캐릭터가 설 타일
};

const FALLBACK_ZONE_ID = "lobby";
const tileKey = ({ col, row }: Tile) => `${col},${row}`;

// tile을 적은 캐릭터를 먼저 세우고, 나머지는 자기 구역 → lobby 순서로 첫 번째 빈 slot에 세웁니다.
export function placeEntities(entities: OfficeEntity[], zones: OfficeZone[]): { placed: PlacedEntity[]; warnings: string[] } {
  const warnings: string[] = [];
  const ids = new Set<string>();
  const taken = new Map<string, string>();
  const tiles = new Map<OfficeEntity, Tile>();
  const slotsOf = (zoneId: string) => zones.find(({ id }) => id === zoneId)?.slots ?? [];

  for (const entity of entities) {
    if (ids.has(entity.id)) warnings.push(`id가 중복되었습니다: ${entity.id}`);
    ids.add(entity.id);
    if (!zones.some(({ id }) => id === entity.zoneId)) warnings.push(`${entity.id}: 없는 zoneId입니다 (${entity.zoneId})`);
    if (!entity.tile) continue;
    const key = tileKey(entity.tile);
    if (taken.has(key)) warnings.push(`같은 타일(${key})에 ${taken.get(key)}, ${entity.id}가 함께 있습니다`);
    taken.set(key, entity.id);
    tiles.set(entity, entity.tile);
  }

  for (const entity of entities) {
    if (entity.tile) continue;
    const slot = [...slotsOf(entity.zoneId), ...slotsOf(FALLBACK_ZONE_ID)].find((tile) => !taken.has(tileKey(tile)));
    if (!slot) {
      warnings.push(`${entity.id}: ${entity.zoneId}와 ${FALLBACK_ZONE_ID}에 빈 자리가 없어 표시하지 못했습니다`);
      continue;
    }
    taken.set(tileKey(slot), entity.id);
    tiles.set(entity, slot);
  }

  const placed = entities.flatMap((entity) => {
    const tile = tiles.get(entity);
    return tile ? [{ ...entity, tile }] : [];
  });
  return { placed, warnings };
}
