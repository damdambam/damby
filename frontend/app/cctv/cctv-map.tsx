"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "@/components/pixel-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api } from "@/lib/api";

const METRICS = [
  { id: "cctv_count", label: "CCTV 설치", year: 2025, unit: "대" },
  { id: "occurrence_count", label: "범죄 발생", year: 2021, unit: "건" },
  { id: "arrest_count", label: "범죄 검거", year: 2021, unit: "건" },
  { id: "population_count", label: "인구", year: 2025, unit: "명" },
] as const;

type MetricId = (typeof METRICS)[number]["id"];

// 백엔드 DistrictStats, CctvMapResponse 응답 구조
type DistrictStats = { district: string } & Record<MetricId, number>;

interface CctvMapResponse {
  metric: MetricId;
  colors: string[];
  districts: DistrictStats[];
  map_html: string;
}

// 백엔드 SimulationRequest, SimulationResponse 요청·응답 구조
const STRATEGIES = [
  { id: "integer_programming", label: "정수계획법" },
  { id: "proportional", label: "비례 배분" },
  { id: "weighted", label: "가중치 배분" },
  { id: "greedy", label: "탐욕 배분" },
  { id: "equal", label: "균등 배분" },
] as const;

type StrategyId = (typeof STRATEGIES)[number]["id"];

interface SimulationRequest {
  allocation_year: number;
  target_count: number;
  min_per_district: number;
  max_per_district: number;
  strategy: StrategyId;
}

interface AllocationRow {
  district: string;
  cctv_count: number;
  new_cctv_count: number;
  arrest_rate: number;
  expected_arrest_rate: number;
}

interface SimulationResponse extends SimulationRequest {
  district_count: number;
  arrest_rate: number;
  expected_arrest_rate: number;
  colors: string[];
  districts: AllocationRow[];
  map_html: string;
}

// 슬라이더 최댓값은 화면 조작 범위일 뿐이며 입력칸에는 더 큰 값도 넣을 수 있습니다.
const SIMULATION_SLIDERS = [
  { id: "target_count", label: "신규 설치 목표(대)", min: 1, max: 5000 },
  { id: "min_per_district", label: "자치구별 최소(대)", min: 0, max: 200 },
  { id: "max_per_district", label: "자치구별 최대(대)", min: 0, max: 200 },
] as const;

type SimulationFieldId = "allocation_year" | (typeof SIMULATION_SLIDERS)[number]["id"];
// 입력 중에는 칸을 비울 수 있도록 문자열로 보관합니다.
type SimulationForm = Record<SimulationFieldId, string> & { strategy: StrategyId };

const DEFAULT_SIMULATION: SimulationForm = {
  allocation_year: "2027",
  target_count: "1000",
  min_per_district: "10",
  max_per_district: "150",
  strategy: "integer_programming",
};

// 서울 자치구 수. 최종 검증은 백엔드가 합니다.
const DISTRICT_COUNT = 25;

// 방금 바꾼 값은 그대로 두고, 나머지 값을 배분 가능한 범위(최소 ≤ 최대, 최소×구 수 ≤ 목표 ≤ 최대×구 수)로 맞춥니다.
function adjustSimulation(form: SimulationForm, changed: SimulationFieldId): SimulationForm {
  let target = Number(form.target_count);
  let low = Number(form.min_per_district);
  let high = Number(form.max_per_district);
  if (changed === "target_count") {
    low = Math.min(low, Math.floor(target / DISTRICT_COUNT));
    high = Math.max(high, Math.ceil(target / DISTRICT_COUNT));
  } else {
    if (changed === "max_per_district") low = Math.min(low, high);
    else high = Math.max(low, high);
    target = Math.min(Math.max(target, low * DISTRICT_COUNT), high * DISTRICT_COUNT);
  }
  return { ...form, target_count: String(target), min_per_district: String(low), max_per_district: String(high) };
}

type SimulationStatus = { state: "sending" | "sent" | "error"; message: string };

export function CctvMap() {
  const [metricId, setMetricId] = useState<MetricId>("cctv_count");
  const [data, setData] = useState<CctvMapResponse | null>(null);
  const [failedMetric, setFailedMetric] = useState<MetricId | null>(null);
  const [simulation, setSimulation] = useState<SimulationForm>(DEFAULT_SIMULATION);
  const [simulationStatus, setSimulationStatus] = useState<SimulationStatus | null>(null);
  const [allocation, setAllocation] = useState<SimulationResponse | null>(null);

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
  const strategyLabel = (id: StrategyId) => STRATEGIES.find((strategy) => strategy.id === id)?.label ?? id;
  const title = allocation
    ? `${allocation.allocation_year}년 구별 신규 CCTV 배분 (${strategyLabel(allocation.strategy)})`
    : `구별 ${metric.label} (${metric.year}년)`;
  // 시뮬레이션 결과가 있으면 배분 지도를, 없으면 선택한 지표 지도를 그립니다.
  const map = allocation
    ? {
        html: allocation.map_html,
        colors: allocation.colors,
        low: allocation.districts[allocation.districts.length - 1].new_cctv_count,
        high: allocation.districts[0].new_cctv_count,
      }
    : current && {
        html: current.map_html,
        colors: current.colors,
        low: current.districts[current.districts.length - 1][metricId],
        high: current.districts[0][metricId],
      };
  async function runSimulation(form: SimulationForm) {
    setSimulationStatus({ state: "sending", message: "배분 중…" });
    try {
      const response = await api<SimulationResponse>(
        "/cctv/simulation",
        {
          allocation_year: Number(form.allocation_year),
          target_count: Number(form.target_count),
          min_per_district: Number(form.min_per_district),
          max_per_district: Number(form.max_per_district),
          strategy: form.strategy,
        } satisfies SimulationRequest,
        "cctv",
      );
      setAllocation(response);
      setSimulationStatus({
        state: "sent",
        message: `${response.district_count}개 구 · ${strategyLabel(response.strategy)} · ${response.target_count.toLocaleString()}대를 배분했습니다. 서울 예상 검거율 ${response.arrest_rate}% → ${response.expected_arrest_rate}%`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "배분하지 못했습니다.";
      setSimulationStatus({ state: "error", message });
    }
  }

  return (
    <section aria-labelledby="cctv-map-title" className="pixel-box p-4 tint-blush sm:p-6">
      <header className="pixel-divider pb-4">
        <h2 id="cctv-map-title" className="scroll-mt-6 text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          색이 진할수록 많습니다. 구에 마우스를 올리면 지표를 비교할 수 있습니다.
        </p>
      </header>

      <form
        aria-labelledby="simulation-title"
        className="mt-4 pixel-box tint-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          void runSimulation(simulation);
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          <h3 id="simulation-title" className="text-sm font-semibold">시뮬레이션 설정</h3>
          <Badge variant="secondary">입력 예시</Badge>
          <div className="ml-auto flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSimulation(DEFAULT_SIMULATION);
                setSimulationStatus(null);
                setAllocation(null);
              }}
            >
              <RotateCcw aria-hidden="true" />
              초기화
            </Button>
            <Button
              type="submit"
              disabled={simulationStatus?.state === "sending"}
              className="font-semibold tint-sky"
            >
              <Send aria-hidden="true" />
              전송
            </Button>
          </div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[7rem_repeat(3,minmax(0,1fr))_12rem]">
          <div className="grid content-start gap-1.5">
            <Label htmlFor="simulation-allocation_year" className="text-xs">배분 연도</Label>
            <Input
              id="simulation-allocation_year"
              type="number"
              inputMode="numeric"
              required
              min={2025}
              step={1}
              value={simulation.allocation_year}
              onChange={(event) => setSimulation({ ...simulation, allocation_year: event.target.value })}
              className="h-9 tabular-nums"
            />
          </div>
          {SIMULATION_SLIDERS.map(({ id, label, min, max }) => (
            <div key={id} className="grid content-start gap-2">
              <Label htmlFor={`simulation-${id}`} className="text-xs">{label}</Label>
              <Slider
                thumbLabel={label}
                min={min}
                max={max}
                value={Math.min(Math.max(Number(simulation[id]) || min, min), max)}
                onValueChange={(value) => setSimulation(adjustSimulation({ ...simulation, [id]: String(value) }, id))}
                onValueCommitted={(value) => void runSimulation(adjustSimulation({ ...simulation, [id]: String(value) }, id))}
              />
              <Input
                id={`simulation-${id}`}
                type="number"
                inputMode="numeric"
                required
                min={min}
                step={1}
                value={simulation[id]}
                onChange={(event) => setSimulation({ ...simulation, [id]: event.target.value })}
                onBlur={() => {
                  if (simulation[id] !== "") setSimulation(adjustSimulation(simulation, id));
                }}
                className="h-9 tabular-nums"
              />
            </div>
          ))}
          <div className="grid content-start gap-1.5">
            <Label htmlFor="simulation-strategy" className="text-xs">배분 전략</Label>
            <NativeSelect
              id="simulation-strategy"
              value={simulation.strategy}
              onChange={(event) => {
                const next = STRATEGIES.find(({ id }) => id === event.target.value);
                if (!next) return;
                setSimulation({ ...simulation, strategy: next.id });
                void runSimulation({ ...simulation, strategy: next.id });
              }}
              className="w-full"
            >
              {STRATEGIES.map(({ id, label }) => (
                <NativeSelectOption key={id} value={id}>{label}</NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          서울 25개 구 · 막대를 놓거나 전략을 바꾸면(또는 전송하면) 선택한 전략으로 구별 신규 CCTV를 배분해 아래 지도와 표에 표시합니다. 예상 검거율은
          인구 1천 명당 CCTV와 검거율의 로그 회귀로 가정한 실습용 추정치입니다.
        </p>
        {simulationStatus && simulationStatus.state !== "sending" && (
          <p
            role={simulationStatus.state === "error" ? "alert" : "status"}
            className={simulationStatus.state === "error" ? "mt-2 text-xs text-destructive" : "mt-2 text-xs text-muted-foreground"}
          >
            {simulationStatus.message}
          </p>
        )}
      </form>

      {!current && (
        <p
          role={failedMetric === metricId ? "alert" : "status"}
          className="flex h-[520px] items-center justify-center text-sm text-muted-foreground"
        >
          {failedMetric === metricId ? "지도를 불러오지 못했습니다." : "지도를 그리는 중…"}
        </p>
      )}

      {current && map && (
        <div className="mt-4">
          <div className="min-w-0">
            {/* folium 지도는 화면과 분리된 문서라서 스크립트만 허용한 iframe에 그립니다. */}
            <iframe
              key={allocation ? "simulation" : current.metric}
              title={`${title} 지도`}
              srcDoc={map.html}
              sandbox="allow-scripts"
              className="h-[420px] w-full bg-popover sm:h-[560px]"
            />
            <div className="mx-auto mt-3 flex max-w-md items-center gap-3 text-xs tabular-nums text-muted-foreground">
              <span>낮음 {map.low.toLocaleString()}</span>
              {/* 지도와 같은 색 단계를 계단식 블록으로 보여 줍니다. */}
              <span aria-hidden="true" className="flex h-3 flex-1 pixel-border">
                {map.colors.map((color) => (
                  <span key={color} className="flex-1" style={{ backgroundColor: color }} />
                ))}
              </span>
              <span>높음 {map.high.toLocaleString()}</span>
            </div>
          </div>


        </div>
      )}

      {allocation && (
        <section aria-labelledby="allocation-title" className="mt-6">
          <h3 id="allocation-title" className="px-1 text-sm font-semibold">
            신규 CCTV 배분 결과 · 서울 예상 검거율 {allocation.arrest_rate}% → {allocation.expected_arrest_rate}%
          </h3>
          <div className="mt-2 overflow-x-auto pixel-box tint-surface p-2">
            <table className="w-full text-sm tabular-nums">
              <thead className="text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-2 py-1.5 text-left font-medium">자치구</th>
                  <th scope="col" className="px-2 py-1.5 text-right font-medium">기존 CCTV(대)</th>
                  <th scope="col" className="px-2 py-1.5 text-right font-medium">신규 배분(대)</th>
                  <th scope="col" className="px-2 py-1.5 text-right font-medium">현재 검거율</th>
                  <th scope="col" className="px-2 py-1.5 text-right font-medium">예상 검거율</th>
                </tr>
              </thead>
              <tbody>
                {allocation.districts.map((row) => (
                  <tr key={row.district} className="even:bg-secondary">
                    <th scope="row" className="px-2 py-1.5 text-left font-medium">{row.district}</th>
                    <td className="px-2 py-1.5 text-right">{row.cctv_count.toLocaleString()}</td>
                    <td className="px-2 py-1.5 text-right font-semibold">{row.new_cctv_count.toLocaleString()}</td>
                    <td className="px-2 py-1.5 text-right">{row.arrest_rate.toFixed(2)}%</td>
                    <td className="px-2 py-1.5 text-right">{row.expected_arrest_rate.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 지표 탭은 로딩 중에도 바꿀 수 있도록 항상 보여 줍니다. */}
      <div className="mt-10">
        <Tabs
          value={metricId}
          onValueChange={(value) => {
            const next = METRICS.find(({ id }) => id === value);
            if (!next) return;
            setMetricId(next.id);
            // 지표를 고르면 배분 지도 대신 그 지표 지도를 보여 줍니다.
            setAllocation(null);
          }}
        >
          <TabsList className="flex-wrap gap-1 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
            {METRICS.map(({ id, label }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="h-9 flex-none px-4 hover:bg-secondary data-active:pixel-btn data-active:bg-(--tint)"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {current && (
        <section aria-labelledby="district-rank-title" className="mt-4">
          <h3 id="district-rank-title" className="px-1 text-sm font-semibold">
            {metric.label} 순위 ({metric.unit})
          </h3>
          <ol className="mt-2 gap-x-4 pixel-box tint-surface p-2 text-sm tabular-nums sm:columns-2 lg:columns-4 xl:columns-5">
            {current.districts.map((row, index) => (
              <li key={row.district} className="flex break-inside-avoid gap-2 px-2 py-1.5 even:bg-secondary">
                <span className="w-5 text-muted-foreground">{index + 1}</span>
                <span className="font-medium">{row.district}</span>
                <span className="ml-auto">{row[metricId].toLocaleString()}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}
