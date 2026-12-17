"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

// 로그인한 사용자(adminOnly면 관리자)만 children을 보여주고, 나머지는 홈으로 보냅니다.
export function AuthGate({ children, adminOnly = false }: { children: ReactNode; adminOnly?: boolean }) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);

  const isAdmin = useAuthStore((state) => state.isAdmin);
  const allowed = status === "authenticated" && (!adminOnly || isAdmin);

  useEffect(() => {
    if (status !== "checking" && !allowed) router.replace("/");
  }, [status, allowed, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        로그인 상태 확인 중...
      </div>
    );
  }

  return children;
}
