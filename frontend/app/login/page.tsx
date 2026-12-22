"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { PASSWORD_PATH } from "@/components/auth-gate";
import { LoginForm } from "@/components/login-form";
import { useAuthStore } from "@/store/auth-store";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = use(searchParams);
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const isAgent = useAuthStore((state) => state.isAgent);
  const mustChangePassword = useAuthStore((state) => state.mustChangePassword);
  const setUser = useAuthStore((state) => state.setUser);

  // 이미 로그인된 사용자 중 초기 비밀번호 사용자는 비밀번호 변경 화면으로,
  // 관리자와 Agent Office 사용자는 관리자 화면으로, 나머지는 채팅 화면으로 이동합니다.
  useEffect(() => {
    if (status !== "authenticated") return;
    if (mustChangePassword) router.replace(PASSWORD_PATH);
    else router.replace(isAdmin || isAgent ? "/admin" : "/chat");
  }, [status, isAdmin, isAgent, mustChangePassword, router]);

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <GlassFolder tint="lavender" tab="LOGIN" className="w-full max-w-4xl">
          <LoginForm
            onLogin={setUser}
            initialError={error === "google" ? "Google 로그인에 실패했습니다. 다시 시도해 주세요." : ""}
          />
        </GlassFolder>
      </div>
    </div>
  );
}
