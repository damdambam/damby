"use client";

import { useState, useSyncExternalStore } from "react";
import { List, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TocItem {
  number: string;
  label: string;
  anchor: string | null; // null이면 아직 화면이 없는 비활성 항목
}

const TOC_GROUPS: { title: string; items: TocItem[] }[] = [
  {
    title: "데이터 준비",
    items: [
      { number: "01", label: "데이터 수집", anchor: null },
      { number: "02", label: "데이터 탐색", anchor: null },
      { number: "03", label: "Geocoding API 실습 (선택)", anchor: null },
    ],
  },
  {
    title: "데이터 분석 및 설계",
    items: [
      { number: "04", label: "데이터 진단 및 전처리", anchor: null },
      { number: "05", label: "자치구별 지표 비교", anchor: null },
      { number: "06", label: "프로젝트 아키텍처", anchor: null },
    ],
  },
  {
    title: "최적화 및 시각화",
    items: [
      { number: "07", label: "추천 디자인 패턴", anchor: null },
      { number: "08", label: "Strategy 패턴에 추가할 최적화 알고리즘", anchor: null },
      { number: "09", label: "Folium 지도 시각화", anchor: "cctv-map-title" },
    ],
  },
];

const ITEM_CLASS = "flex gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function CctvToc() {
  const [open, setOpen] = useState(true);
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");

  function renderItem({ number, label, anchor }: TocItem) {
    const content = (
      <>
        <span className="tabular-nums">{number}</span>
        <span>{label}</span>
      </>
    );

    if (!anchor) {
      return (
        <span aria-disabled="true" className={cn(ITEM_CLASS, "text-muted-foreground/70")}>
          {content}
        </span>
      );
    }

    const active = hash === `#${anchor}`;
    return (
      <a
        href={`#${anchor}`}
        aria-current={active ? "location" : undefined}
        className={cn(
          ITEM_CLASS,
          "text-muted-foreground hover:bg-white/50",
          active && "glass-button border font-semibold text-foreground [--tint:var(--color-blush)]",
        )}
      >
        {content}
      </a>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex justify-end">
        <Button
          size="lg"
          aria-expanded={open}
          aria-controls="cctv-toc"
          onClick={() => setOpen((prev) => !prev)}
          className="font-semibold [--tint:var(--color-sky)]"
        >
          {open ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
          {open ? "목차 닫기" : "목차 열기"}
        </Button>
      </div>
      <nav
        id="cctv-toc"
        aria-label="서울시 CCTV 목차"
        hidden={!open}
        className="glass mt-3 rounded-3xl p-4"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {TOC_GROUPS.map(({ title, items }) => (
            <div key={title}>
              <p className="px-2 text-sm font-semibold">{title}</p>
              <ul className="mt-2">
                {items.map((item) => <li key={item.number}>{renderItem(item)}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
