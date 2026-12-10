"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const DATA_SUMMARY = [
  { label: "학습 데이터", key: "training_count", unit: "명" },
  { label: "테스트 데이터", key: "test_count", unit: "명" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%" },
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
        {DATA_SUMMARY.map(({ label, key, unit }) => (
          <div key={key} className="rounded-2xl border border-border bg-slate-50 p-3 dark:bg-muted/40">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-xl font-bold tabular-nums sm:text-2xl">{summary ? `${summary[key]}${unit}` : "—"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
