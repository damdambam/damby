import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SpeechBubbleProps = { icon: "!" | "?" | "ㅋ" | "♥" | "…"; label?: ReactNode; className?: string };

// 계단식 꼬리가 달린 말풍선. label을 주면 아이콘 대신 글자를 보여 줍니다.
export function SpeechBubble({ icon, label, className }: SpeechBubbleProps) {
  return (
    <span className={cn("pixel-float relative block w-max border-2 border-ink bg-paper px-2 py-1 text-center font-pixel text-[12px] leading-4 text-ink", className)}>
      {label ?? <span className="font-bold text-roof-500">{icon}</span>}
      {/* 꼬리: 4px 단위로 좁아지는 두 단 */}
      <span aria-hidden="true" className="absolute top-full left-1/2 -ml-1.5 h-1 w-3 border-x-2 border-ink bg-paper" />
      <span aria-hidden="true" className="absolute top-[calc(100%+4px)] left-1/2 -ml-0.5 size-1 bg-ink" />
    </span>
  );
}
