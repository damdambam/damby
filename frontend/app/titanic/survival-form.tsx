"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export function SurvivalForm() {
  const [survived, setSurvived] = useState<boolean | null>(null);

  function predictSurvival(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const passenger = new FormData(event.currentTarget);
    const age = Number(passenger.get("age"));
    const cabin = passenger.get("cabin");
    const isFemale = passenger.get("sex") === "female";

    // Preview the result states with a local rule until a model is connected.
    setSurvived(age < 12 || (isFemale && cabin !== "3") || (cabin === "1" && age < 40));
  }

  return (
    <form onSubmit={predictSurvival} className="mt-3 grid gap-3 text-sm">
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-sex">성별</Label>
        <NativeSelect id="titanic-sex" name="sex" defaultValue="female" className="w-full bg-background">
          <NativeSelectOption value="female">여성</NativeSelectOption>
          <NativeSelectOption value="male">남성</NativeSelectOption>
        </NativeSelect>
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-age">나이</Label>
        <Input id="titanic-age" name="age" type="number" min={0} max={120} required defaultValue={25} className="bg-background" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="titanic-cabin">객실 등급</Label>
        <NativeSelect id="titanic-cabin" name="cabin" defaultValue="1" className="w-full bg-background">
          <NativeSelectOption value="1">1등석</NativeSelectOption>
          <NativeSelectOption value="2">2등석</NativeSelectOption>
          <NativeSelectOption value="3">3등석</NativeSelectOption>
        </NativeSelect>
      </div>
      <Button type="submit" size="lg">
        생존 예측하기
      </Button>
      <output className="grid gap-1 rounded-xl border border-border bg-card p-3 text-center">
        <span className="text-muted-foreground">{survived === null ? "예측 결과 예시" : "모의 예측 결과"}</span>
        <strong className={survived === false ? "text-2xl text-rose-700 dark:text-rose-400" : "text-2xl text-emerald-700 dark:text-emerald-400"}>
          {survived === false ? "생존하지 못함" : "생존"}
        </strong>
      </output>
    </form>
  );
}
