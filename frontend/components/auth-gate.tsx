"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

// 로그인한 사용자만 children을 보여주고, 미인증이면 홈으로 보냅니다.
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    if (status === "guest") router.replace("/");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-muted text-sm text-muted-foreground">
        로그인 상태 확인 중...
      </div>
    );
  }

  return children;
}
