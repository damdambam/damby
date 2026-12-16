"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

const DATA_SUMMARY = [
  { label: "학습 데이터", key: "training_count", unit: "명", href: "/titanic/training" },
  { label: "테스트 데이터", key: "test_count", unit: "명", href: "/titanic/test" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명", href: "/titanic/survivors" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%", href: null },
] as const;
type TitanicSummaryData = Record<(typeof DATA_SUMMARY)[number]["key"], number>;

export function TitanicSummary() {
  const [summary, setSummary] = useState<TitanicSummaryData | null>(null);
  const [summaryError, setSummaryError] = useState(false);

  useEffect(() => {
    let active = true;

    api<TitanicSummaryData>("/titanic", undefined, "titanic")
      .then((data) => {
        if (!data || !DATA_SUMMARY.every(({ key }) => Number.isFinite(data[key]))) {
          throw new Error("Invalid Titanic summary");
        }
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) setSummaryError(true);
      });

    return () => { active = false; };
  }, []);

  return (
    <>
      {summaryError && <p role="alert" className="mb-3 text-sm text-destructive">타이타닉 데이터 요약을 불러오지 못했습니다.</p>}
      <dl aria-label="타이타닉 데이터 요약" aria-busy={!summary && !summaryError} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {DATA_SUMMARY.map(({ label, key, unit, href }) => {
          const value = summary ? `${summary[key]}${unit}` : "—";
          return (
            <div key={key} className="glass rounded-2xl p-4">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums sm:text-2xl">
                {href ? (
                  <Link href={href} className="underline-offset-4 hover:underline">
                    {value}
                  </Link>
                ) : (
                  value
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <Link
        href="/titanic/features"
        className="mt-3 flex items-center justify-between glass rounded-2xl p-4 [--tint:var(--color-mint)] hover:brightness-[1.03]"
      >
        <span>
          <span className="block text-sm text-muted-foreground">피처 엔지니어링</span>
          <span className="mt-1 block font-semibold">피처 사용 여부 · 결측치 · 처리 방법 정하기</span>
        </span>
        <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
      </Link>
    </>
  );
}
