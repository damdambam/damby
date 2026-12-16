"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { api } from "@/lib/api";

// 백엔드 SurvivalResponse 응답 구조
interface SurvivalPrediction {
  survived: number;
}

export function SurvivalForm() {
  const [survived, setSurvived] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function predictSurvival(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const passenger = new FormData(event.currentTarget);
    setLoading(true);
    setError("");

    try {
      const result = await api<SurvivalPrediction>("/predict", {
        gender: passenger.get("gender"),
        age: Number(passenger.get("age")),
        pclass: Number(passenger.get("pclass")),
      }, "titanic");
      setSurvived(result.survived === 1);
    } catch (cause) {
      setSurvived(null);
      setError(cause instanceof Error ? cause.message : "예측하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={predictSurvival} className="mt-3 grid gap-3 text-sm">
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-gender">성별</Label>
        <NativeSelect id="titanic-gender" name="gender" defaultValue="female" className="w-full bg-background">
          <NativeSelectOption value="female">여성</NativeSelectOption>
          <NativeSelectOption value="male">남성</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-age">나이</Label>
        <Input id="titanic-age" name="age" type="number" min={0} max={120} required defaultValue={25} className="bg-background" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-pclass">객실 등급</Label>
        <NativeSelect id="titanic-pclass" name="pclass" defaultValue="1" className="w-full bg-background">
          <NativeSelectOption value="1">1등석</NativeSelectOption>
          <NativeSelectOption value="2">2등석</NativeSelectOption>
          <NativeSelectOption value="3">3등석</NativeSelectOption>
        </NativeSelect>
      </div>
      <Button type="submit" size="lg" disabled={loading}>
        {loading ? "예측하는 중…" : "생존 예측하기"}
      </Button>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <output className="grid gap-1 rounded-xl border border-border bg-card p-3 text-center">
        <span className="text-muted-foreground">{survived === null ? "예측 결과 예시" : "예측 결과"}</span>
        <strong className={survived === false ? "text-2xl text-rose-700 dark:text-rose-400" : "text-2xl text-emerald-700 dark:text-emerald-400"}>
          {survived === false ? "생존하지 못함" : "생존"}
        </strong>
      </output>
    </form>
  );
}
