"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";

type AuthGateProps = { children: ReactNode; adminOnly?: boolean; allowAgent?: boolean; passwordPage?: boolean };

export const PASSWORD_PATH = "/account/password";

// 로그인한 사용자(adminOnly면 관리자, allowAgent면 Agent Office 사용자도)만 children을 보여주고, 나머지는 홈으로 보냅니다.
// 초기 비밀번호를 아직 바꾸지 않은 사용자는 비밀번호 변경 화면으로 보냅니다.
export function AuthGate({ children, adminOnly = false, allowAgent = false, passwordPage = false }: AuthGateProps) {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);

  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isAgent = useAuthStore((state) => state.isAgent);
  const mustChangePassword = useAuthStore((state) => state.mustChangePassword);
  const allowed = status === "authenticated" && (!adminOnly || isAdmin || (allowAgent && isAgent));
  const needsPasswordChange = allowed && mustChangePassword && !passwordPage;

  useEffect(() => {
    if (status !== "checking" && !allowed) router.replace("/");
    else if (needsPasswordChange) router.replace(PASSWORD_PATH);
  }, [status, allowed, needsPasswordChange, router]);

  if (!allowed || needsPasswordChange) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        로그인 상태 확인 중...
      </div>
    );
  }

  return children;
}
