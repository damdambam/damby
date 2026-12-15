"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// 백엔드 PassengerResponse 응답 구조
export interface Passenger {
  passenger_id: number;
  survived: number | null;
  pclass: number;
  name: string;
  gender: string;
  age: number | null;
  sib_sp: number;
  parch: number;
  ticket: string;
  fare: number | null;
  cabin: string | null;
  embarked: string | null;
}

const EMPTY = "—";

export function PassengerList({
  path,
  title,
  showSurvived = true,
}: {
  path: "/titanic/training" | "/titanic/test" | "/titanic/survivors";
  title: string;
  showSurvived?: boolean;
}) {
  const [passengers, setPassengers] = useState<Passenger[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    api<Passenger[]>(path, undefined, "titanic")
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid passenger list");
        if (active) setPassengers(data);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });

    return () => { active = false; };
  }, [path]);

  return (
    <section
      aria-labelledby="passenger-list-title"
      className="rounded-2xl border border-[#C9BFA9] bg-[#FBF9F5] p-4 shadow-md sm:p-6"
    >
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DEC9] pb-4">
        <h1 id="passenger-list-title" className="text-xl font-bold sm:text-2xl">
          {title}
        </h1>
        <p className="text-sm text-[#6B5E52]">
          {passengers ? `총 ${passengers.length}명` : loadError ? "" : "불러오는 중…"}
        </p>
      </header>

      {loadError && (
        <p role="alert" className="mt-4 text-sm text-destructive">
          승객 데이터를 불러오지 못했습니다.
        </p>
      )}

      {passengers && (
        <div className="mt-4 max-h-[70svh] overflow-auto rounded-xl border border-[#D8CFC0]">
          <table className="w-full min-w-[56rem] text-left text-sm tabular-nums">
            <thead className="sticky top-0 bg-[#EFE9DD] text-[#6B5E52]">
              <tr>
                <th className="px-3 py-2 font-semibold">번호</th>
                {showSurvived && <th className="px-3 py-2 font-semibold">생존</th>}
                <th className="px-3 py-2 font-semibold">등급</th>
                <th className="px-3 py-2 font-semibold">이름</th>
                <th className="px-3 py-2 font-semibold">성별</th>
                <th className="px-3 py-2 font-semibold">나이</th>
                <th className="px-3 py-2 font-semibold">형제·배우자</th>
                <th className="px-3 py-2 font-semibold">부모·자녀</th>
                <th className="px-3 py-2 font-semibold">티켓</th>
                <th className="px-3 py-2 font-semibold">요금</th>
                <th className="px-3 py-2 font-semibold">객실</th>
                <th className="px-3 py-2 font-semibold">탑승항</th>
              </tr>
            </thead>
            <tbody>
              {passengers.map((p) => (
                <tr key={p.passenger_id} className="border-t border-[#E5DEC9] even:bg-[#F6F2EA]/60">
                  <td className="px-3 py-2">{p.passenger_id}</td>
                  {showSurvived && (
                    <td className={p.survived === 1 ? "px-3 py-2 text-emerald-700" : "px-3 py-2 text-rose-700"}>
                      {p.survived === 1 ? "생존" : p.survived === 0 ? "사망" : EMPTY}
                    </td>
                  )}
                  <td className="px-3 py-2">{p.pclass}등석</td>
                  <td className="px-3 py-2">{p.name}</td>
                  <td className="px-3 py-2">{p.gender === "female" ? "여성" : p.gender === "male" ? "남성" : p.gender}</td>
                  <td className="px-3 py-2">{p.age ?? EMPTY}</td>
                  <td className="px-3 py-2">{p.sib_sp}</td>
                  <td className="px-3 py-2">{p.parch}</td>
                  <td className="px-3 py-2">{p.ticket}</td>
                  <td className="px-3 py-2">{p.fare === null ? EMPTY : p.fare.toFixed(2)}</td>
                  <td className="px-3 py-2">{p.cabin ?? EMPTY}</td>
                  <td className="px-3 py-2">{p.embarked ?? EMPTY}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
