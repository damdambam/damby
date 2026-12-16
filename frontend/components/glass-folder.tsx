import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const TINTS = {
  lavender: "#bcc3f2",
  mint: "#c2dfc9",
  peach: "#fccfa6",
  sky: "#c3dcec",
  blush: "#ebc6df",
} as const;

export type GlassTint = keyof typeof TINTS;

// 탭이 달린 유리 폴더 외곽선. border-image로 잘라 쓰므로 폴더 크기가 변해도 탭 곡선은 유지됩니다.
function folderOutline(color: string) {
  const path =
    "M1 23a22 22 0 0 1 22-22H236c24 0 24 40 48 40H377a22 22 0 0 1 22 22V177a22 22 0 0 1-22 22H23a22 22 0 0 1-22-22Z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".8"/><stop offset=".35" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="${color}" stop-opacity=".5"/></linearGradient><clipPath id="c"><path d="${path}"/></clipPath></defs><path d="${path}" fill="url(#f)"/><path d="${path}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" clip-path="url(#c)"/><path d="${path}" fill="none" stroke="${color}" stroke-width="1.5"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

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
  const outline: CSSProperties = {
    borderStyle: "solid",
    borderWidth: "70px 30px 30px 300px",
    borderImageSource: folderOutline(TINTS[tint]),
    borderImageSlice: "70 30 30 300 fill",
  };

  return (
    <div className={cn("relative isolate flex flex-col p-5 pt-15 sm:p-6 sm:pt-16", className)}>
      <div
        aria-hidden="true"
        style={outline}
        className="pointer-events-none absolute inset-0 -z-10 drop-shadow-[0_14px_16px_rgb(45_45_70/0.2)]"
      />
      <div className="absolute left-5 top-0 flex h-10 items-center gap-1.5 text-xs font-semibold">
        {tab}
      </div>
      {children}
    </div>
  );
}
