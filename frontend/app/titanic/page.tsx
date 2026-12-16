import { Ship } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { Badge } from "@/components/ui/badge";
import { ModelAccuracy } from "./model-accuracy";
import { SurvivalForm } from "./survival-form";
import { TitanicSummary } from "./titanic-summary";
import { TitanicToc } from "./titanic-toc";

const PROJECT_STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];

export default function TitanicPage() {
  return (
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <AppHeader />

      <main className="mx-auto w-full max-w-[70rem] flex-1 px-6 pb-10 pt-2">
        <TitanicToc />
        <div className="pl-6">
          <span className="inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-[#C9BFA9] bg-[#EFE9DD] px-5 py-2 text-xs font-bold tracking-wider text-[#9E2B25]">
            <Ship className="size-3.5" aria-hidden="true" />
            TITANIC · MACHINE LEARNING PROJECT
          </span>
        </div>

        <section
          aria-labelledby="titanic-dashboard-title"
          className="rounded-2xl border border-[#C9BFA9] bg-[#EFE9DD] p-4 text-[#2B2623] shadow-md sm:p-6"
        >
          <div className="rounded-xl border border-[#D8CFC0] bg-[#FBF9F5] p-4 sm:p-6">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
              <div className="flex items-center gap-3">
                <Ship className="size-7 shrink-0 text-[#9E2B25]" aria-hidden="true" />
                <div>
                  <h1 id="titanic-dashboard-title" className="text-xl font-bold sm:text-2xl">
                    타이타닉 생존자 예측
                  </h1>
                  <p className="text-sm text-[#6B5E52]">Titanic · Machine Learning Project</p>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="border border-[#C7A1A4] bg-[#E8C6C8]/70 text-[#2B2623]"
              >
                실습 프로젝트 01
              </Badge>
            </header>

            <ol
              aria-label="프로젝트 진행 단계"
              className="grid grid-cols-2 gap-3 py-5 text-sm font-medium text-[#6B5E52] lg:grid-cols-4"
            >
              {PROJECT_STEPS.map((step, index) => (
                <li key={step}>
                  {index + 1}. {step}
                </li>
              ))}
            </ol>

            <TitanicSummary />

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <section
                aria-labelledby="model-accuracy-title"
                className="min-w-0 rounded-2xl border border-[#D8CFC0] bg-[#EFE9DD]/50 p-4"
              >
                <h2 id="model-accuracy-title" className="text-lg font-bold">
                  알고리즘 성능 비교
                </h2>
                <p className="mt-1 text-sm text-[#6B5E52]">정확도 · 학습 데이터 5-fold 교차검증 평균</p>
                <ModelAccuracy />
              </section>

              <section
                aria-labelledby="survival-prediction-title"
                className="min-w-0 rounded-2xl border border-[#D8CFC0] bg-[#EFE9DD]/50 p-4"
              >
                <h2 id="survival-prediction-title" className="text-lg font-bold">
                  나의 생존 가능성 예측
                </h2>
                <p className="mt-1 text-sm text-[#6B5E52]">내가 타이타닉에 탑승했다면?</p>
                <SurvivalForm />
              </section>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
