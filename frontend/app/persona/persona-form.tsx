"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

// 백엔드 SajuResponse 응답 구조
interface SajuResult {
  name: string;
  birth_date: string;
  zodiac: string;
  element: string;
  summary: string;
}

export function PersonaForm() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [result, setResult] = useState<SajuResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !birthDate) return;

    setLoading(true);
    setError("");

    try {
      setResult(await api<SajuResult>("/persona/saju", { name: trimmedName, birth_date: birthDate }, "persona"));
    } catch (cause) {
      setResult(null);
      setError(cause instanceof Error ? cause.message : "조회하지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="persona-name">이름</Label>
            <Input
              id="persona-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="홍길동"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="persona-birth">생년월일</Label>
            <Input
              id="persona-birth"
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
        </div>

        <Button type="submit" size="lg" disabled={loading} className="w-full [--tint:var(--color-blush)] sm:w-auto sm:px-8">
          {loading ? "조회하는 중…" : "조회"}
        </Button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </form>

      {result && (
        <div aria-live="polite" className="mt-8 glass rounded-2xl p-5">
          <h2 className="text-base font-semibold">{result.name}님의 사주 조회 결과</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              ["생년월일", result.birth_date],
              ["띠", result.zodiac],
              ["오행", result.element],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-white/55 p-3">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed">{result.summary}</p>
        </div>
      )}
    </>
  );
}
