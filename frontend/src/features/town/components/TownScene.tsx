"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PixelButton } from "@/src/shared/ui/pixel/PixelButton";
import { SpeechBubble } from "@/src/shared/ui/pixel/SpeechBubble";
import { TOWN_MENU, type TownMenuItem } from "../data/town-menu";
import { TOWN_PROPS, type TownProp } from "../data/town-props";

const px = (value: number) => `calc(var(--s) * ${value}px)`;

// 해변 마을: 위 70%는 모래, 아래 30%는 바다. 원본 480x320(모바일 320x480)을 정수배로 키웁니다.
export function TownScene() {
  return (
    <section aria-label="해변 마을" className="[--s:1] lg:[--s:2]">
      <div className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-[70%] bottom-0">
          <div aria-hidden="true" className="pixel-sea absolute inset-0" />
          <div aria-hidden="true" className="pixel-shore absolute inset-x-0 -top-px h-8" />
          <div aria-hidden="true" className="pixel-shore absolute inset-x-0 -bottom-px h-8 rotate-180" />
        </div>
        <div className="relative mx-auto h-[480px] w-[320px] md:h-[calc(var(--s)*320px)] md:w-[calc(var(--s)*480px)]">
          {TOWN_PROPS.map((prop) => <TownObject key={prop.id} prop={prop} />)}
        </div>
      </div>

      {/* 모바일에서는 같은 메뉴를 버튼 목록으로도 보여 줍니다. */}
      <nav aria-label="마을 메뉴" className="grid gap-4 px-6 pt-6 md:hidden">
        {Object.values(TOWN_MENU).map(({ id, label, href }) =>
          href ? (
            <PixelButton key={id} size="lg" nativeButton={false} render={<Link href={href} />}>{label}</PixelButton>
          ) : (
            <PixelButton key={id} size="lg" tone="wood" disabled>{label} (준비 중)</PixelButton>
          ),
        )}
      </nav>
    </section>
  );
}

function TownObject({ prop }: { prop: TownProp }) {
  const { id, sprite, size: [width, height], desktop, mobile, animated, menu } = prop;
  const [mobileX, mobileY] = mobile ?? [0, 0];
  const style = {
    "--dx": desktop[0], "--dy": desktop[1], "--mx": mobileX, "--my": mobileY,
    width: px(width), height: px(height),
  } as CSSProperties;
  const className = cn(
    "absolute left-[calc(var(--mx)*1px)] top-[calc(var(--my)*1px)] md:left-[calc(var(--s)*var(--dx)*1px)] md:top-[calc(var(--s)*var(--dy)*1px)]",
    !mobile && "hidden md:block",
  );
  const frames = animated ? 2 : 1;
  const image = (
    <span className="block size-full overflow-hidden">
      <Image
        src={sprite}
        alt=""
        width={width * frames}
        height={height}
        loading="eager"
        draggable={false}
        className={cn("max-w-none", animated && "pixel-sprite")}
        style={{ width: px(width * frames), height: px(height) }}
      />
    </span>
  );

  if (!menu) return <div aria-hidden="true" className={cn("pointer-events-none", className)} style={style}>{image}</div>;
  return <TownLink item={TOWN_MENU[menu]} spriteId={id} className={className} style={style}>{image}</TownLink>;
}

type TownLinkProps = {
  item: TownMenuItem;
  spriteId: string;
  className: string;
  style: CSSProperties;
  children: React.ReactNode;
};

function TownLink({ item, spriteId, className, style, children }: TownLinkProps) {
  const isDamdap = spriteId === "damdap";
  const text = item.href ? item.label : `${item.label} · 준비 중`;
  const content = (
    <>
      {children}
      {isDamdap && (
        <SpeechBubble icon="!" className="absolute! bottom-full left-full -ml-3 group-hover:invisible group-focus-visible:invisible" />
      )}
      <span
        className={cn(
          "pointer-events-none invisible absolute left-1/2 z-20 -translate-x-1/2 pb-2 group-hover:visible group-focus-visible:visible",
          spriteId === "house" || spriteId === "grass" ? "top-4" : "bottom-full",
        )}
      >
        <SpeechBubble icon="!" label={text} />
      </span>
    </>
  );
  const shared = { className: cn("group hover:z-10 focus-visible:z-10", className), style, "aria-label": text };

  if (!item.href) return <button type="button" aria-disabled="true" {...shared}>{content}</button>;
  // 집과 Damdap은 같은 곳으로 가므로 키보드 이동은 Damdap 하나만 멈춥니다.
  return <Link href={item.href} tabIndex={spriteId === "house" ? -1 : undefined} {...shared}>{content}</Link>;
}
