import Image from "next/image";
import { CHIBI_HEIGHT, CHIBI_WIDTH, drawChibi, type ChibiLook } from "@/src/shared/ui/pixel/chibi";
import { PixelPaths } from "@/src/shared/ui/pixel/pixel-svg";
import type { OfficeEntity } from "../domain/agent";

const HAIRS = ["ink", "wood-700", "office-carpet-navy", "wood-500", "office-tile", "sand-500"] as const;
const SHIRTS = ["sea-500", "roof-500", "grass-600", "sand-300", "office-rug-purple", "sea-700"] as const;
const HAIR_STYLES = ["short", "long", "bun", "cap"] as const;
const PERIOD_MS = 800;

function hash(text: string): number {
  return [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
}

type AgentSpriteProps = { entity: Pick<OfficeEntity, "id" | "label">; sprite?: string };

// 32x48 그림 2프레임을 0.8초마다 번갈아 보여 줍니다. 시작 시점은 id로 정해 캐릭터마다 다릅니다.
export function AgentSprite({ entity, sprite }: AgentSpriteProps) {
  const seed = hash(entity.id);
  const style = {
    width: `calc(var(--s) * ${CHIBI_WIDTH * 2}px)`,
    height: `calc(var(--s) * ${CHIBI_HEIGHT}px)`,
    animationDelay: `-${seed % PERIOD_MS}ms`,
  };
  return (
    <span className="block h-[calc(var(--s)*48px)] w-[calc(var(--s)*32px)] overflow-hidden">
      {sprite ? (
        <Image
          src={sprite}
          alt=""
          width={CHIBI_WIDTH * 2}
          height={CHIBI_HEIGHT}
          loading="eager"
          draggable={false}
          className="pixel-sprite max-w-none"
          style={style}
        />
      ) : (
        <PlaceholderChibi label={entity.label} seed={seed} style={style} />
      )}
    </span>
  );
}

// 스프라이트 PNG가 없을 때: 이름 첫 글자를 적은 팻말을 든 임시 치비
function PlaceholderChibi({ label, seed, style }: { label: string; seed: number; style: React.CSSProperties }) {
  const look: ChibiLook = {
    hair: HAIRS[seed % HAIRS.length],
    shirt: SHIRTS[(seed >>> 3) % SHIRTS.length],
    pants: "office-carpet-navy",
    hairStyle: HAIR_STYLES[(seed >>> 6) % HAIR_STYLES.length],
    placard: true,
  };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${CHIBI_WIDTH * 2} ${CHIBI_HEIGHT}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="pixel-sprite block max-w-none"
      style={style}
    >
      {([0, 1] as const).map((frame) => (
        <g key={frame} transform={`translate(${frame * CHIBI_WIDTH} 0)`}>
          <PixelPaths grid={drawChibi(look, frame)} />
          <text x={10} y={41 + frame} fontSize={12} className="fill-ink font-pixel">
            {[...label].slice(0, 1).join("").toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  );
}
