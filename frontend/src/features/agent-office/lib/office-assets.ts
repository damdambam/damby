import { existsSync } from "node:fs";
import { join } from "node:path";
import type { OfficeEntity } from "../domain/agent";

export type OfficeAssets = { backgroundSrc: string; spriteFiles: string[] };

const hasPublicFile = (path: string) => existsSync(join(process.cwd(), "public", path));

// 준비된 그림만 쓰고, 없으면 임시 배경·임시 캐릭터를 보여 줍니다(빌드할 때 한 번 확인). 서버 전용입니다.
export function findOfficeAssets(entities: OfficeEntity[], background: string, temporaryBackground: string): OfficeAssets {
  return {
    backgroundSrc: hasPublicFile(background) ? background : temporaryBackground,
    spriteFiles: entities.flatMap(({ sprite }) => (sprite && hasPublicFile(sprite) ? [sprite] : [])),
  };
}
