"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type SajuResult = {
  name: string;
  birthDate: string;
  zodiac: string;
  element: string;
  summary: string;
};

const ZODIACS = [
  "원숭이띠",
  "닭띠",
  "개띠",
  "돼지띠",
  "쥐띠",
  "소띠",
  "호랑이띠",
  "토끼띠",
  "용띠",
  "뱀띠",
  "말띠",
  "양띠",
];

const ELEMENTS = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"];

export function SajuForm() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState<SajuResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !birthDate) return;

    const year = Number(birthDate.split("-")[0]) || 2000;
    const month = Number(birthDate.split("-")[1]) || 1;
    const day = Number(birthDate.split("-")[2]) || 1;

    const zodiac = ZODIACS[year % 12];
    const element = ELEMENTS[(year + month + day) % ELEMENTS.length];

    setResult({
      name: trimmedName,
      birthDate,
      zodiac,
      element,
      summary: `${trimmedName}님은 ${zodiac}이며 ${element}의 기운이 조화롭게 흐르는 사주입니다. 계획한 일을 차분히 실행하면 좋은 결실을 얻을 수 있습니다.`,
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="saju-name">이름</Label>
            <Input
              id="saju-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="홍길동"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="saju-birth">생년월일</Label>
            <Input
              id="saju-birth"
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" size="lg" className="w-full sm:w-auto sm:px-8">
          조회
        </Button>
      </form>

      {result && (
        <div aria-live="polite" className="mt-8 rounded-2xl border bg-slate-50 p-5">
          <h2 className="text-base font-bold text-slate-900">{result.name}님의 사주 조회 결과</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["생년월일", result.birthDate],
              ["띠", result.zodiac],
              ["오행", result.element],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border bg-white p-3">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">{result.summary}</p>
        </div>
      )}
    </>
  );
}
