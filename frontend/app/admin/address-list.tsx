"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// 백엔드 AddressResponse 응답 구조
interface Address {
  email: string;
  name: string | null;
  team: string | null;
  role: string | null;
  is_registered: boolean;
}

export function AddressList() {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api<Address[]>("/admin/addresses")
      .then((loaded) => {
        if (active) setAddresses(loaded);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "주소록을 불러오지 못했습니다.");
      });
    return () => {
      active = false;
    };
  }, []);

  const registeredCount = addresses?.filter(({ is_registered }) => is_registered).length ?? 0;

  return (
    <div>
      <h2 className="font-sans text-[24px] leading-8 font-bold">Address List</h2>
      {error ? (
        <p role="alert" className="mt-1 text-sm text-destructive">{error}</p>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">
          {addresses ? `전체 ${addresses.length}명 · 등록 완료 ${registeredCount}명` : "주소록을 불러오는 중입니다."}
        </p>
      )}
      {addresses && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b-2 border-ink text-muted-foreground">
              <tr>
                <th scope="col" className="w-20 px-3 py-2">등록</th>
                <th scope="col" className="px-3 py-2">name</th>
                <th scope="col" className="px-3 py-2">email</th>
                <th scope="col" className="px-3 py-2">team</th>
                <th scope="col" className="px-3 py-2">role</th>
              </tr>
            </thead>
            <tbody>
              {addresses.map(({ email, name, team, role, is_registered }) => (
                <tr key={email} className="border-b border-ink/20">
                  <td className="px-3 py-2">
                    {/* 등록 여부를 보여 주기만 합니다. 사용자 추가로 등록하면 자동으로 체크됩니다. */}
                    <input
                      type="checkbox"
                      checked={is_registered}
                      disabled
                      aria-label={`${name ?? email} 등록 ${is_registered ? "완료" : "안 됨"}`}
                      className="pixel-check block"
                    />
                  </td>
                  <td className="px-3 py-2 font-semibold whitespace-nowrap">{name ?? "-"}</td>
                  <td className="px-3 py-2">{email}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{team ?? "-"}</td>
                  <td className="px-3 py-2">{role ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
