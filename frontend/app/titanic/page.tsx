import { Ship } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { Badge } from "@/components/ui/badge";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { SurvivalForm } from "./survival-form";
import { TitanicSummary } from "./titanic-summary";

const PROJECT_STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];
const MODEL_ACCURACY = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

export default function TitanicPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      <AppHeader />

      <main className="mr-4 ml-20 max-w-[70rem] pt-4 pb-6 md:mx-auto md:w-[70%]">
        <section
          aria-labelledby="titanic-dashboard-title"
          className="mt-6 rounded-3xl border border-border bg-card p-4 text-foreground sm:p-5"
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <Ship className="size-7 shrink-0" aria-hidden="true" />
              <div>
                <h1 id="titanic-dashboard-title" className="text-xl font-bold sm:text-2xl">타이타닉 생존자 예측</h1>
                <p className="text-sm text-muted-foreground">Titanic · Machine Learning Project</p>
              </div>
            </div>
            <Badge variant="secondary">실습 프로젝트 01</Badge>
          </header>

          <ol aria-label="프로젝트 진행 단계" className="grid grid-cols-2 gap-3 py-5 text-sm font-medium text-muted-foreground lg:grid-cols-4">
            {PROJECT_STEPS.map((step, index) => <li key={step}>{index + 1}. {step}</li>)}
          </ol>

          <TitanicSummary />

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <section aria-labelledby="model-accuracy-title" className="min-w-0 rounded-2xl border border-border bg-slate-50 p-4 dark:bg-muted/40">
              <h2 id="model-accuracy-title" className="text-lg font-bold">알고리즘 성능 비교</h2>
              <p className="mt-1 text-sm text-muted-foreground">정확도 · 예시 데이터</p>
              <div className="mt-4 space-y-4">
                {MODEL_ACCURACY.map(({ name, accuracy }) => (
                  <Progress key={name} value={accuracy}>
                    <ProgressLabel className="font-normal">{name}</ProgressLabel>
                    <ProgressValue />
                  </Progress>
                ))}
              </div>
            </section>

            <section aria-labelledby="survival-prediction-title" className="min-w-0 rounded-2xl border border-border bg-slate-50 p-4 dark:bg-muted/40">
              <h2 id="survival-prediction-title" className="text-lg font-bold">나의 생존 가능성 예측</h2>
              <p className="mt-1 text-sm text-muted-foreground">내가 타이타닉에 탑승했다면?</p>
              <SurvivalForm />
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
