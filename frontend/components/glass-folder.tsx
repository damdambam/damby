import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TINTS = {
  lavender: "tint-lavender",
  mint: "tint-mint",
  peach: "tint-peach",
  sky: "tint-sky",
  blush: "tint-blush",
} as const;

export type GlassTint = keyof typeof TINTS;

// 탭이 달린 픽셀 폴더. 탭이 몸통의 윗 테두리를 덮어 폴더처럼 이어져 보입니다.
export function GlassFolder({
  tab,
  tint,
  className,
  children,
}: {
  tab: ReactNode;
  tint: GlassTint;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative isolate flex flex-col p-5 pt-15 sm:p-6 sm:pt-16", TINTS[tint], className)}>
      <div aria-hidden="true" className="pixel-box pointer-events-none absolute inset-x-0 top-10 bottom-0 -z-10" />
      <div className="absolute top-0 left-0 flex h-[calc(--spacing(10)+var(--pixel-border))] items-center gap-1.5 border-(length:--pixel-border) border-b-0 border-(--pixel-ink) bg-(--tint) px-5 pb-(--pixel-border) font-pixel text-xs font-semibold">
        {tab}
      </div>
      {children}
    </div>
  );
}
