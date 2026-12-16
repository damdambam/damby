"use client";

import { useEffect, useState } from "react";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { api } from "@/lib/api";

// 백엔드 ModelScoreResponse 응답 구조
interface ModelScore {
  model_name: string;
  accuracy: number;
}

const MODEL_LABELS: Record<string, string> = {
  DecisionTree: "Decision Tree",
  RandomForest: "Random Forest",
  LogisticRegression: "Logistic Regression",
  NaiveBayes: "Naive Bayes",
};
const PERCENT_FORMAT: Intl.NumberFormatOptions = {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

export function ModelAccuracy() {
  const [scores, setScores] = useState<ModelScore[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    api<ModelScore[]>("/titanic/models/scores", undefined, "titanic")
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid model scores");
        if (active) setScores([...data].sort((a, b) => b.accuracy - a.accuracy));
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => { active = false; };
  }, []);

  if (loadError) {
    return (
      <p role="alert" className="mt-4 text-sm text-destructive">
        모델 점수를 불러오지 못했습니다.
      </p>
    );
  }

  if (!scores) {
    return (
      <p role="status" className="mt-4 text-sm text-muted-foreground">
        모델을 평가하는 중입니다. 몇 초 걸릴 수 있습니다…
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      {scores.map(({ model_name, accuracy }) => (
        <Progress key={model_name} value={accuracy} max={1} format={PERCENT_FORMAT}>
          <ProgressLabel className="font-normal">{MODEL_LABELS[model_name] ?? model_name}</ProgressLabel>
          <ProgressValue />
        </Progress>
      ))}
    </div>
  );
}
