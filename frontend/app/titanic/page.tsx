import { Ship } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { Badge } from "@/components/ui/badge";
import { ModelAccuracy } from "./model-accuracy";
import { SurvivalForm } from "./survival-form";
import { TitanicGallery } from "./titanic-gallery";
import { TitanicSummary } from "./titanic-summary";
import { TitanicToc } from "./titanic-toc";

const PROJECT_STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];

export default function TitanicPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-8 md:px-10">
        <section aria-labelledby="titanic-dashboard-title">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-3">
              <Ship className="size-8 shrink-0" aria-hidden="true" />
              <div>
                <h1
                  id="titanic-dashboard-title"
                  className="text-3xl font-medium tracking-tight sm:text-4xl"
                >
                  타이타닉 생존자 예측
                </h1>
                <p className="text-sm text-muted-foreground">Titanic · Machine Learning Project</p>
              </div>
            </div>
            <Badge
              variant="outline"
              className="glass-button h-7 px-3 [--tint:var(--color-blush)]"
            >
              실습 프로젝트 01
            </Badge>
          </header>

          <TitanicGallery />

          <div className="mt-12">
            <TitanicToc />
          </div>

          <div className="glass rounded-3xl p-4 sm:p-6">
            <ol
              aria-label="프로젝트 진행 단계"
              className="grid grid-cols-2 gap-3 pb-5 text-sm font-medium text-muted-foreground lg:grid-cols-4"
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
                className="glass min-w-0 rounded-2xl p-5 [--tint:var(--color-lavender)]"
              >
                <h2 id="model-accuracy-title" className="scroll-mt-6 text-lg font-semibold">
                  알고리즘 성능 비교
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  정확도 · 학습 데이터 5-fold 교차검증 평균
                </p>
                <ModelAccuracy />
              </section>

              <section
                aria-labelledby="survival-prediction-title"
                className="glass min-w-0 rounded-2xl p-5 [--tint:var(--color-peach)]"
              >
                <h2 id="survival-prediction-title" className="scroll-mt-6 text-lg font-semibold">
                  나의 생존 가능성 예측
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
                <SurvivalForm />
              </section>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
