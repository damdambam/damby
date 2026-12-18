"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "lucide-react";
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

// 백엔드 SeoulStateRequest, SeoulStateResponse 요청·응답 구조
interface SeoulStateRequest {
  district: string;
  cctv_count: number;
  occurrence_count: number;
  arrest_count: number;
  population_count: number;
}

interface SeoulStateResponse extends SeoulStateRequest {
  latitude: number;
  longitude: number;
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

interface SimulationResponse extends SimulationRequest {
  district_count: number;
}

const SIMULATION_FIELDS = [
  { id: "allocation_year", label: "배분 연도", min: 2025 },
  { id: "target_count", label: "신규 설치 목표(대)", min: 1 },
  { id: "min_per_district", label: "자치구별 최소(대)", min: 0 },
  { id: "max_per_district", label: "자치구별 최대(대)", min: 0 },
] as const;

type SimulationFieldId = (typeof SIMULATION_FIELDS)[number]["id"];
// 입력 중에는 칸을 비울 수 있도록 문자열로 보관합니다.
type SimulationForm = Record<SimulationFieldId, string> & { strategy: StrategyId };

const DEFAULT_SIMULATION: SimulationForm = {
  allocation_year: "2027",
  target_count: "1000",
  min_per_district: "10",
  max_per_district: "150",
  strategy: "integer_programming",
};

type SimulationStatus = { state: "sending" | "sent" | "error"; message: string };

type SubmitStatus = { district: string; state: "sending" | "sent" | "error"; message: string };

// 지도(iframe)에서 구를 클릭하면 보내는 메시지
function readDistrictMessage(data: unknown) {
  if (typeof data !== "object" || data === null) return null;
  const { type, district } = data as Record<string, unknown>;
  return type === "district_select" && typeof district === "string" ? district : null;
}

export function CctvMap() {
  const [metricId, setMetricId] = useState<MetricId>("cctv_count");
  const [data, setData] = useState<CctvMapResponse | null>(null);
  const [failedMetric, setFailedMetric] = useState<MetricId | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(null);
  const [draft, setDraft] = useState<SeoulStateRequest | null>(null);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus | null>(null);
  const [simulation, setSimulation] = useState<SimulationForm>(DEFAULT_SIMULATION);
  const [simulationStatus, setSimulationStatus] = useState<SimulationStatus | null>(null);
  const mapFrame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.source !== mapFrame.current?.contentWindow) return;
      const district = readDistrictMessage(event.data);
      if (district) setSelectedDistrict(district);
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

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
  const selected = current
    ? current.districts.find(({ district }) => district === selectedDistrict) ?? current.districts[0]
    : null;
  // 슬라이더로 바꾼 값이 있으면 그 값을, 없으면 원래 값을 보여 줍니다.
  const values: SeoulStateRequest | null =
    selected && (draft?.district === selected.district ? draft : selected);
  const status = submitStatus?.district === selected?.district ? submitStatus : null;

  async function submitState(state: SeoulStateRequest) {
    setSubmitStatus({ district: state.district, state: "sending", message: "전송 중…" });
    try {
      const response = await api<SeoulStateResponse>(
        "/cctv/seoul",
        {
          district: state.district,
          cctv_count: state.cctv_count,
          occurrence_count: state.occurrence_count,
          arrest_count: state.arrest_count,
          population_count: state.population_count,
        } satisfies SeoulStateRequest,
        "cctv",
      );
      setDraft(response);
      setSubmitStatus({ district: response.district, state: "sent", message: `${response.district} 값을 전송했습니다.` });
    } catch (error) {
      const message = error instanceof Error ? error.message : "전송하지 못했습니다.";
      setSubmitStatus({ district: state.district, state: "error", message });
    }
  }

  async function checkSimulation(form: SimulationForm) {
    setSimulationStatus({ state: "sending", message: "확인 중…" });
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
      const strategy = STRATEGIES.find(({ id }) => id === response.strategy)?.label ?? response.strategy;
      setSimulationStatus({
        state: "sent",
        message: `${response.district_count}개 구 · ${strategy} · ${response.target_count.toLocaleString()}대 조건을 확인했습니다.`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "조건을 확인하지 못했습니다.";
      setSimulationStatus({ state: "error", message });
    }
  }

  return (
    <section aria-labelledby="cctv-map-title" className="glass rounded-3xl p-4 [--tint:var(--color-blush)] sm:p-6">
      <header className="border-b pb-4">
        <h2 id="cctv-map-title" className="scroll-mt-6 text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          색이 진할수록 많습니다. 구를 클릭하면 오른쪽에서 지표를 비교할 수 있습니다.
        </p>
      </header>

      {!current && (
        <p
          role={failedMetric === metricId ? "alert" : "status"}
          className="flex h-[520px] items-center justify-center text-sm text-muted-foreground"
        >
          {failedMetric === metricId ? "지도를 불러오지 못했습니다." : "지도를 그리는 중…"}
        </p>
      )}

      {current && selected && values && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            {/* folium 지도는 화면과 분리된 문서라서 스크립트만 허용한 iframe에 그립니다. */}
            <iframe
              ref={mapFrame}
              key={current.metric}
              title={`${title} 지도`}
              srcDoc={current.map_html}
              sandbox="allow-scripts"
              className="h-[420px] w-full rounded-2xl bg-white/35 sm:h-[560px]"
            />
            <div className="mx-auto mt-3 flex max-w-md items-center gap-3 text-xs tabular-nums text-muted-foreground">
              <span>낮음 {current.districts[current.districts.length - 1][metricId].toLocaleString()}</span>
              <span
                aria-hidden="true"
                className="h-3 flex-1 rounded-full border border-white/80"
                style={{ backgroundImage: `linear-gradient(90deg, ${current.colors.join(", ")})` }}
              />
              <span>높음 {current.districts[0][metricId].toLocaleString()}</span>
            </div>
          </div>

          <section aria-labelledby="district-stats-title" className="self-start rounded-2xl border bg-white/40 p-4">
            <form
              aria-labelledby="simulation-title"
              className="mb-5 border-b pb-5"
              onSubmit={(event) => {
                event.preventDefault();
                void checkSimulation(simulation);
              }}
            >
              <div className="flex items-center gap-2">
                <SlidersHorizontal aria-hidden="true" className="size-4" />
                <h3 id="simulation-title" className="text-sm font-semibold">시뮬레이션 설정</h3>
                <Badge variant="secondary" className="ml-auto">입력 예시</Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {SIMULATION_FIELDS.map(({ id, label, min }) => (
                  <div key={id} className={id === "allocation_year" || id === "target_count" ? "col-span-2 grid gap-1.5" : "grid gap-1.5"}>
                    <Label htmlFor={`simulation-${id}`} className="text-xs">{label}</Label>
                    <Input
                      id={`simulation-${id}`}
                      type="number"
                      inputMode="numeric"
                      required
                      min={min}
                      step={1}
                      value={simulation[id]}
                      onChange={(event) => setSimulation({ ...simulation, [id]: event.target.value })}
                      className="h-9 tabular-nums"
                    />
                  </div>
                ))}
                <div className="col-span-2 grid gap-1.5">
                  <Label htmlFor="simulation-strategy" className="text-xs">배분 전략</Label>
                  <NativeSelect
                    id="simulation-strategy"
                    value={simulation.strategy}
                    onChange={(event) => {
                      const next = STRATEGIES.find(({ id }) => id === event.target.value);
                      if (next) setSimulation({ ...simulation, strategy: next.id });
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
                서울 25개 구 · 입력값만 확인하며 지도는 바뀌지 않습니다.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSimulation(DEFAULT_SIMULATION);
                    setSimulationStatus(null);
                  }}
                >
                  <RotateCcw aria-hidden="true" />
                  초기화
                </Button>
                <Button
                  type="submit"
                  disabled={simulationStatus?.state === "sending"}
                  className="flex-1 font-semibold [--tint:var(--color-sky)]"
                >
                  조건 확인
                </Button>
              </div>
              {simulationStatus && simulationStatus.state !== "sending" && (
                <p
                  role={simulationStatus.state === "error" ? "alert" : "status"}
                  className={simulationStatus.state === "error" ? "mt-2 text-xs text-destructive" : "mt-2 text-xs text-muted-foreground"}
                >
                  {simulationStatus.message}
                </p>
              )}
            </form>

            <h3 id="district-stats-title" className="sr-only">자치구 지표</h3>
            <NativeSelect
              aria-label="자치구 선택"
              value={selected.district}
              onChange={(event) => setSelectedDistrict(event.target.value)}
              className="w-full"
            >
              {current.districts
                .map(({ district }) => district)
                .sort((a, b) => a.localeCompare(b, "ko"))
                .map((district) => (
                  <NativeSelectOption key={district} value={district}>
                    {district}
                  </NativeSelectOption>
                ))}
            </NativeSelect>

            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                void submitState(values);
              }}
            >
              <ul className="space-y-5">
                {METRICS.map(({ id, label, year, unit }) => {
                  // 서울 최댓값보다 크게도 조정할 수 있도록 최댓값의 1.5배까지 허용합니다.
                  const max = Math.ceil(Math.max(...current.districts.map((row) => row[id])) * 1.5);
                  return (
                    <li key={id}>
                      <div className="mb-2 flex items-baseline gap-2">
                        <span className={id === metricId ? "text-sm font-semibold" : "text-sm font-medium"}>
                          {label} <span className="text-xs font-normal text-muted-foreground">({year}년)</span>
                        </span>
                        <span className="ml-auto text-sm tabular-nums">
                          {values[id].toLocaleString()}{unit}
                        </span>
                      </div>
                      <Slider
                        thumbLabel={`${values.district} ${label}`}
                        min={0}
                        max={max}
                        value={values[id]}
                        onValueChange={(value) => setDraft({ ...values, [id]: value })}
                      />
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">막대를 움직여 값을 바꾼 뒤 전송하세요.</p>
              <Button
                type="submit"
                disabled={status?.state === "sending"}
                className="mt-3 w-full font-semibold [--tint:var(--color-sky)]"
              >
                <Send aria-hidden="true" />
                전송
              </Button>
              {status && status.state !== "sending" && (
                <p
                  role={status.state === "error" ? "alert" : "status"}
                  className={status.state === "error" ? "mt-2 text-xs text-destructive" : "mt-2 text-xs text-muted-foreground"}
                >
                  {status.message}
                </p>
              )}
            </form>
          </section>
        </div>
      )}

      {/* 지표 탭은 로딩 중에도 바꿀 수 있도록 항상 보여 줍니다. */}
      <div className="mt-10">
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
      </div>

      {current && (
        <section aria-labelledby="district-rank-title" className="mt-4">
          <h3 id="district-rank-title" className="px-1 text-sm font-semibold">
            {metric.label} 순위 ({metric.unit})
          </h3>
          <ol className="mt-2 gap-x-4 rounded-2xl border bg-white/40 p-2 text-sm tabular-nums sm:columns-2 lg:columns-4 xl:columns-5">
            {current.districts.map((row, index) => (
              <li key={row.district} className="flex break-inside-avoid gap-2 rounded-lg px-2 py-1.5 even:bg-white/35">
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
