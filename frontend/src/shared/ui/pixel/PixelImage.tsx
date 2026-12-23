import Image from "next/image";
import { cn } from "@/lib/utils";
import manifest from "@/public/pixel/manifest.json";

function findImage(id: string) {
  const image = manifest.find((entry) => entry.id === id);
  if (!image) throw new Error(`public/pixel/manifest.json에 없는 그림: ${id}`);
  const [width, height] = image.size.split("x").map(Number);
  return { ...image, width, height };
}

type PixelImageProps = { id: string; preload?: boolean; className?: string };

// 원본 크기의 정수배로만 키웁니다. 배율은 상위 요소의 CSS 변수 --s로 정합니다(없으면 x1).
export function PixelImage({ id, preload, className }: PixelImageProps) {
  const { path, subject, width, height } = findImage(id);
  return (
    <Image
      src={path}
      alt={subject}
      width={width}
      height={height}
      preload={preload}
      className={cn("max-w-none shrink-0", className)}
      style={{ width: `calc(var(--s, 1) * ${width}px)`, height: `calc(var(--s, 1) * ${height}px)` }}
    />
  );
}

// 그림이 서 있는 틀: 모래 바탕 + 아래 1/3은 바닥(모래) 또는 바다
export function PixelScene({
  id,
  ground = "sand",
  preload,
  className,
}: PixelImageProps & { ground?: "sand" | "sea" }) {
  const wide = findImage(id).width > 96;
  return (
    <div className={cn("@container w-full", className)}>
      <div
        className={cn(
          "relative h-full min-h-[calc(var(--s)*144px)] overflow-hidden bg-sand-100 [--s:1] @min-[560px]:[--s:3]",
          wide ? "@min-[352px]:[--s:2]" : "@min-[216px]:[--s:2]",
        )}
      >
        <div className={cn("absolute inset-x-0 bottom-0 h-1/3", ground === "sea" ? "pixel-sea" : "border-t-2 border-sand-500 bg-sand-300")} />
        <div className="absolute inset-x-0 bottom-[calc(100%/3-var(--s)*4px)] flex justify-center">
          <PixelImage id={id} preload={preload} />
        </div>
      </div>
    </div>
  );
}
