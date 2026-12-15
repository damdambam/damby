"use client";

import { useEffect, useState } from "react";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { api } from "@/lib/api";

// 백엔드 FeatureResponse 응답 구조
export interface Feature {
  feature_name: string;
  label: string;
  data_type: string;
  scale: string;
  missing_count: number;
  missing_rate: number;
  outlier_count: number | null;
  default_use: boolean;
  method_options: string[];
}

type Selection = Record<string, { use: boolean; method: string }>;

const EMPTY = "—";

export function FeatureTable() {
  const [features, setFeatures] = useState<Feature[] | null>(null);
  const [selection, setSelection] = useState<Selection>({});
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    api<Feature[]>("/titanic/features", undefined, "titanic")
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid feature list");
        if (!active) return;
        setFeatures(data);
        setSelection(Object.fromEntries(
          data.map((f) => [f.feature_name, { use: f.default_use, method: f.method_options[0] ?? "" }]),
        ));
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => { active = false; };
  }, []);

  function update(name: string, change: Partial<Selection[string]>) {
    setSelection((prev) => ({ ...prev, [name]: { ...prev[name], ...change } }));
  }

  const usedCount = Object.values(selection).filter((s) => s.use).length;

  return (
    <section
      aria-labelledby="feature-table-title"
      className="rounded-2xl border border-[#C9BFA9] bg-[#FBF9F5] p-4 shadow-md sm:p-6"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-4">
        <div>
          <h1 id="feature-table-title" className="text-xl font-bold sm:text-2xl">
            피처 엔지니어링
          </h1>
          <p className="mt-1 text-sm text-[#6B5E52]">
            학습 데이터(train.csv) 기준 · 타깃 Survived(생존 여부) 제외 · 아웃라이어는 IQR 1.5배 기준
          </p>
        </div>
        <p className="text-sm text-[#6B5E52]">
          {features ? `사용 피처 ${usedCount} / ${features.length}개` : loadError ? "" : "불러오는 중…"}
        </p>
      </header>

      {loadError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          피처 정보를 불러오지 못했습니다.
        </p>
      )}

      {features && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D8CFC0]">
          <table className="w-full min-w-[56rem] text-left text-sm tabular-nums">
            <thead className="bg-[#EFE9DD] text-[#6B5E52]">
              <tr>
                <th className="px-3 py-2 font-semibold">사용</th>
                <th className="px-3 py-2 font-semibold">피처</th>
                <th className="px-3 py-2 font-semibold">데이터 타입</th>
                <th className="px-3 py-2 font-semibold">척도</th>
                <th className="px-3 py-2 font-semibold">결측치</th>
                <th className="px-3 py-2 font-semibold">아웃라이어</th>
                <th className="px-3 py-2 font-semibold">처리 방법</th>
              </tr>
            </thead>
            <tbody>
              {features.map((f) => {
                const row = selection[f.feature_name];
                const checkboxId = `feature-use-${f.feature_name}`;
                return (
                  <tr
                    key={f.feature_name}
                    className={`border-t border-[#E5DEC9] even:bg-[#F6F2EA]/60 ${row?.use ? "" : "text-[#6B5E52]/60"}`}
                  >
                    <td className="px-3 py-2">
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={row?.use ?? false}
                        onChange={(e) => update(f.feature_name, { use: e.target.checked })}
                        className="size-4 accent-[#9E2B25]"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <label htmlFor={checkboxId} className="cursor-pointer">
                        <span className="font-medium">{f.label}</span> ({f.feature_name})
                      </label>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{f.data_type}</td>
                    <td className="px-3 py-2">{f.scale}</td>
                    <td className={f.missing_count ? "px-3 py-2 text-rose-700" : "px-3 py-2"}>
                      {f.missing_count ? `${f.missing_count}개 (${f.missing_rate}%)` : "없음"}
                    </td>
                    <td className={f.outlier_count ? "px-3 py-2 text-amber-700" : "px-3 py-2"}>
                      {f.outlier_count === null ? EMPTY : f.outlier_count ? `${f.outlier_count}개` : "없음"}
                    </td>
                    <td className="px-3 py-2">
                      <NativeSelect
                        aria-label={`${f.label} 처리 방법`}
                        value={row?.method ?? ""}
                        disabled={!row?.use}
                        onChange={(e) => update(f.feature_name, { method: e.target.value })}
                        className="w-full min-w-48 bg-background"
                      >
                        {f.method_options.map((method) => (
                          <NativeSelectOption key={method} value={method}>
                            {method}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
