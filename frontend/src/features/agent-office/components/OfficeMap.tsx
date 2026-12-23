"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { NameTag, StatusDot } from "@/src/shared/ui/pixel/NameTag";
import { PixelButton } from "@/src/shared/ui/pixel/PixelButton";
import { SpeechBubble } from "@/src/shared/ui/pixel/SpeechBubble";
import { getAriaLabel, STATUS_LABELS, type OfficeEntity, type PlacedEntity } from "../domain/agent";
import { placeEntities, type OfficeZone } from "../domain/zone";
import { MAP_HEIGHT, MAP_WIDTH, tileCenter, tileZIndex } from "../lib/iso";
import type { OfficeAssets } from "../lib/office-assets";
import { AgentDetailPanel } from "./AgentDetailPanel";
import { AgentListView } from "./AgentListView";
import { AgentSprite } from "./AgentSprite";

const DRAG_THRESHOLD = 4;
// 이름표·소개 카드는 항상 모든 캐릭터보다 위에 보입니다.
const TAG_Z_INDEX = 1000;

const px = (value: number) => `calc(var(--s) * ${value}px)`;

type OfficeMapProps = {
  title: string;
  summary?: string;
  entities: OfficeEntity[];
  zones: OfficeZone[];
  assets: OfficeAssets;
};

export function OfficeMap({ title, summary, entities, zones, assets }: OfficeMapProps) {
  const router = useRouter();
  const [showList, setShowList] = useState(false);
  const [selected, setSelected] = useState<PlacedEntity | null>(null);
  const { placed, warnings } = useMemo(() => placeEntities(entities, zones), [entities, zones]);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") warnings.forEach((warning) => console.warn(`[agent-office] ${warning}`));
  }, [warnings]);

  function openEntity(entity: PlacedEntity) {
    if (entity.href) router.push(entity.href);
    else setSelected(entity);
  }

  return (
    <div className="min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-sans text-[24px] leading-8 font-bold">
            <span aria-hidden="true" className="text-accent-teal">✦</span> {title}
          </h2>
          {summary && <p className="mt-1 text-sm text-muted-foreground">{summary}</p>}
        </div>
        <PixelButton tone="wood" aria-pressed={showList} onClick={() => setShowList((previous) => !previous)}>
          {showList ? "지도로 보기" : "목록으로 보기"}
        </PixelButton>
      </div>
      {showList ? (
        <AgentListView entities={placed} zones={zones} onSelect={openEntity} />
      ) : (
        <PanArea>
          <Image
            src={assets.backgroundSrc}
            alt=""
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            preload
            draggable={false}
            className="max-w-none"
            style={{ width: px(MAP_WIDTH), height: px(MAP_HEIGHT) }}
          />
          {placed.map((entity) => (
            <OfficeCharacter
              key={entity.id}
              entity={entity}
              sprite={assets.spriteFiles.find((file) => file === entity.sprite)}
              onOpen={() => openEntity(entity)}
            />
          ))}
        </PanArea>
      )}
      <AgentDetailPanel entity={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// 틀이 지도 x2(1376px)보다 넓으면 x2, 아니면 x1로 보여 줍니다.
// 지도가 틀보다 넓으면 마우스 드래그나 손가락으로 좌우로 움직입니다(손가락은 브라우저 기본 스크롤).
function PanArea({ children }: { children: React.ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startX: number; scrollLeft: number } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const element = area.current;
    if (element) element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
  }, []);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    dragged.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { startX: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    if (event.buttons === 0) {
      drag.current = null;
      return;
    }
    const distance = event.clientX - drag.current.startX;
    if (Math.abs(distance) > DRAG_THRESHOLD) dragged.current = true;
    if (dragged.current) event.currentTarget.scrollLeft = drag.current.scrollLeft - distance;
  }

  return (
    <div
      ref={area}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={() => { drag.current = null; }}
      onClickCapture={(event) => {
        // 지도를 끌다가 캐릭터 위에서 놓으면 열리지 않게 합니다.
        if (!dragged.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragged.current = false;
      }}
      className="@container cursor-grab overflow-x-auto pb-4 select-none active:cursor-grabbing"
    >
      <div
        className="relative isolate mx-auto [--s:1] @min-[1376px]:[--s:2]"
        style={{ width: px(MAP_WIDTH), height: px(MAP_HEIGHT) }}
      >
        {children}
      </div>
    </div>
  );
}

type OfficeCharacterProps = { entity: PlacedEntity; sprite?: string; onOpen: () => void };

function OfficeCharacter({ entity, sprite, onOpen }: OfficeCharacterProps) {
  const { label, status, description, href, tile } = entity;
  const { x, y } = tileCenter(tile);

  // 버튼 자체는 쌓임 맥락을 만들지 않으므로 몸(타일 순서)과 이름표(항상 위)의 z-index가 따로 적용됩니다.
  return (
    <button
      type="button"
      aria-label={getAriaLabel(entity)}
      onClick={onOpen}
      className="group absolute cursor-pointer focus-visible:outline-none"
      style={{ left: px(x - 16), top: px(y - 48), width: px(32), height: px(48) }}
    >
      <span
        className="absolute inset-0 block group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:outline-3 group-focus-visible:outline-dashed group-focus-visible:outline-ink"
        style={{ zIndex: tileZIndex(tile) }}
      >
        <AgentSprite entity={entity} sprite={sprite} />
        {status === "busy" && (
          <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-2">
            <SpeechBubble icon="…" />
          </span>
        )}
      </span>
      <span className="absolute top-[calc(100%+4px)] left-1/2 -translate-x-1/2" style={{ zIndex: TAG_Z_INDEX }}>
        <NameTag label={label} status={status} linked={Boolean(href)} />
      </span>
      <span
        className={cn(
          "pointer-events-none invisible absolute bottom-[calc(100%+8px)] left-1/2 block w-44 -translate-x-1/2 border-2 border-ink bg-paper p-2 text-left font-sans text-[12px] leading-4 text-ink",
          "group-hover:visible group-focus-visible:visible",
        )}
        style={{ zIndex: TAG_Z_INDEX + 1 }}
      >
        <strong className="block">{label}</strong>
        {description && <span className="mt-1 block">{description}</span>}
        {status && (
          <span className="mt-1 flex items-center gap-1.5">
            <StatusDot status={status} />
            {STATUS_LABELS[status]}
          </span>
        )}
      </span>
    </button>
  );
}
