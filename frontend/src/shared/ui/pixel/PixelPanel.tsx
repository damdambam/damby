import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// 나무 액자 카드. 테두리·못·안쪽 색은 styles/pixel-theme.css의 pixel-box가 그립니다.
export function PixelPanel({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("pixel-box p-4 sm:p-6", className)} {...props} />;
}
