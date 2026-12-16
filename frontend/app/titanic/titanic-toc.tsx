"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { List, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TocItem {
  number: string;
  label: string;
  href: string | null; // null이면 아직 화면이 없는 비활성 항목
  relatedPaths?: string[];
}

const TOC_GROUPS: { title: string; items: TocItem[] }[] = [
  {
    title: "데이터 준비",
    items: [
      {
        number: "01",
        label: "데이터 탐색",
        href: "/titanic/training",
        relatedPaths: ["/titanic/test", "/titanic/survivors"],
      },
      { number: "02", label: "데이터 진단 및 전처리", href: "/titanic/features" },
      { number: "03", label: "전처리 결과 (적용 후)", href: null },
    ],
  },
  {
    title: "모델 학습과 예측",
    items: [
      { number: "04", label: "모델 학습", href: "/titanic#model-accuracy-title" },
      { number: "05", label: "생존 예측", href: "/titanic#survival-prediction-title" },
    ],
  },
];

const ITEM_CLASS = "flex gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function TitanicToc() {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");

  function renderItem({ number, label, href, relatedPaths }: TocItem) {
    const content = (
      <>
        <span className="tabular-nums">{number}</span>
        <span>{label}</span>
      </>
    );

    if (!href) {
      return (
        <span aria-disabled="true" className={cn(ITEM_CLASS, "text-muted-foreground/70")}>
          {content}
        </span>
      );
    }

    const active = href === pathname + hash || (relatedPaths?.includes(pathname) ?? false);
    const linkProps = {
      "aria-current": active ? ("page" as const) : undefined,
      className: cn(
        ITEM_CLASS,
        "text-muted-foreground hover:bg-white/50",
        active && "glass-button border font-semibold text-foreground [--tint:var(--color-lavender)]",
      ),
    };

    // 같은 화면 안의 이동은 hashchange가 발생하도록 기본 앵커를 사용합니다.
    const [path, anchor] = href.split("#");
    return anchor && path === pathname
      ? <a href={`#${anchor}`} {...linkProps}>{content}</a>
      : <Link href={href} {...linkProps}>{content}</Link>;
  }

  return (
    <div className="mb-6">
      <div className="flex justify-end">
        <Button
          size="lg"
          aria-expanded={open}
          aria-controls="titanic-toc"
          onClick={() => setOpen((prev) => !prev)}
          className="font-semibold [--tint:var(--color-sky)]"
        >
          {open ? <X aria-hidden="true" /> : <List aria-hidden="true" />}
          {open ? "목차 닫기" : "목차 열기"}
        </Button>
      </div>
      <nav
        id="titanic-toc"
        aria-label="타이타닉 목차"
        hidden={!open}
        className="glass mt-3 rounded-3xl p-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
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
