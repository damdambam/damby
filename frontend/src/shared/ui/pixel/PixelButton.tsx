import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type PixelButtonProps = Omit<ComponentProps<typeof Button>, "variant"> & { tone?: "primary" | "wood" };

// 주요 버튼은 지붕색, 보조 버튼은 나무색입니다.
export function PixelButton({ tone = "primary", ...props }: PixelButtonProps) {
  return <Button variant={tone === "primary" ? "default" : "outline"} {...props} />;
}
