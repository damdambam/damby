import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// 제목 탭이 달린 나무 액자 카드(PixelPanel과 같은 pixel-box)입니다.
export function GlassFolder({ tab, className, children }: { tab: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col pt-9", className)}>
      <div className="relative flex flex-1 flex-col pixel-box p-4 sm:p-6">
        <div className="absolute bottom-[calc(100%+8px)] left-0 flex h-9 items-center gap-1.5 bg-wood-700 px-4 font-pixel text-[12px] text-paper">
          {tab}
        </div>
        {children}
      </div>
    </div>
  );
}
