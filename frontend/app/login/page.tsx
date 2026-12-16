"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { LoginForm } from "@/components/login-form";
import { useAuthStore } from "@/store/auth-store";

export default function LoginPage() {
  const router = useRouter();
  const status = useAuthStore((state) => state.status);
  const setUser = useAuthStore((state) => state.setUser);

  // 이미 로그인된 사용자는 관리자 화면으로 이동합니다.
  useEffect(() => {
    if (status === "authenticated") router.replace("/admin");
  }, [status, router]);

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <GlassFolder tint="lavender" tab="LOGIN" className="w-full max-w-4xl">
          <LoginForm onLogin={setUser} />
        </GlassFolder>
      </div>
    </div>
  );
}
