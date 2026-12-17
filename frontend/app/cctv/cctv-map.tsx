"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";

const METRICS = [
  { id: "cctv_count", label: "CCTV 설치", year: 2025, unit: "대" },
  { id: "occurrence_count", label: "범죄 발생", year: 2021, unit: "건" },
  { id: "arrest_count", label: "범죄 검거", year: 2021, unit: "건" },
  { id: "population_count", label: "인구", year: 2025, unit: "명" },
] as const;

type MetricId = (typeof METRICS)[number]["id"];

// 백엔드 CctvMapResponse 응답 구조
interface CctvMapResponse {
  metric: MetricId;
  colors: string[];
  districts: { district: string; value: number }[];
  map_html: string;
}

export function CctvMap() {
  const [metricId, setMetricId] = useState<MetricId>("cctv_count");
  const [data, setData] = useState<CctvMapResponse | null>(null);
  const [failedMetric, setFailedMetric] = useState<MetricId | null>(null);

  useEffect(() => {
    let active = true;

    api<CctvMapResponse>(`/cctv/map?metric=${metricId}`, undefined, "cctv")
      .then((response) => {
        if (!active) return;
        setData(response);
        setFailedMetric(null);
      })
      .catch(() => {
        if (active) setFailedMetric(metricId);
      });

    return () => { active = false; };
  }, [metricId]);

  const metric = METRICS.find(({ id }) => id === metricId) ?? METRICS[0];
  const current = data?.metric === metricId ? data : null;
  const title = `구별 ${metric.label} (${metric.year}년)`;

  return (
    <section aria-labelledby="cctv-map-title" className="glass rounded-3xl p-4 [--tint:var(--color-blush)] sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <h2 id="cctv-map-title" className="text-lg font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            색이 진할수록 많습니다. 구 위에 마우스를 올리면 전체 값을 볼 수 있습니다.
          </p>
        </div>
        <Tabs
          value={metricId}
          onValueChange={(value) => {
            const next = METRICS.find(({ id }) => id === value);
            if (next) setMetricId(next.id);
          }}
        >
          <TabsList className="flex-wrap gap-1 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
            {METRICS.map(({ id, label }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="h-9 flex-none rounded-full px-4 hover:bg-white/40 data-active:glass-button data-active:bg-(--tint)"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </header>

      {!current && (
        <p
          role={failedMetric === metricId ? "alert" : "status"}
          className="flex h-[520px] items-center justify-center text-sm text-muted-foreground"
        >
          {failedMetric === metricId ? "지도를 불러오지 못했습니다." : "지도를 그리는 중…"}
        </p>
      )}

      {current && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            {/* folium 지도는 화면과 분리된 문서라서 스크립트만 허용한 iframe에 그립니다. */}
            <iframe
              key={current.metric}
              title={`${title} 지도`}
              srcDoc={current.map_html}
              sandbox="allow-scripts"
              className="h-[420px] w-full rounded-2xl bg-white/35 sm:h-[560px]"
            />
            <div className="mx-auto mt-3 flex max-w-md items-center gap-3 text-xs tabular-nums text-muted-foreground">
              <span>낮음 {current.districts[current.districts.length - 1].value.toLocaleString()}</span>
              <span
                aria-hidden="true"
                className="h-3 flex-1 rounded-full border border-white/80"
                style={{ backgroundImage: `linear-gradient(90deg, ${current.colors.join(", ")})` }}
              />
              <span>높음 {current.districts[0].value.toLocaleString()}</span>
            </div>
          </div>

          <div className="max-h-[600px] overflow-y-auto rounded-2xl [scrollbar-width:thin] border bg-white/40" tabIndex={0} role="region" aria-label={`${title} 표`}>
            <table className="w-full text-left text-sm tabular-nums">
              <thead className="sticky top-0 bg-[#f3e3e8] text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 font-semibold">순위</th>
                  <th scope="col" className="px-3 py-2 font-semibold">구</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold whitespace-nowrap">{metric.label}({metric.unit})</th>
                </tr>
              </thead>
              <tbody>
                {current.districts.map(({ district, value }, index) => (
                  <tr key={district} className="border-t even:bg-white/35">
                    <td className="px-3 py-1.5 text-muted-foreground">{index + 1}</td>
                    <td className="px-3 py-1.5 font-medium">{district}</td>
                    <td className="px-3 py-1.5 text-right">{value.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
