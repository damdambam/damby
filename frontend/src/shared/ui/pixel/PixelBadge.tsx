import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function PixelBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex h-7 items-center bg-roof-500 px-3 font-pixel text-[12px] text-paper shadow-[0_2px_0_0_var(--roof-700)]", className)}
      {...props}
    />
  );
}
