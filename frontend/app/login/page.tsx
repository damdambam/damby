"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { House } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Button } from "@/components/ui/button";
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
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <header className="flex items-center justify-between px-6 py-4 md:px-10">
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="홈으로 이동"
          className="rounded-xl border border-[#D8CFC0] bg-[#EFE9DD] text-[#2B2623] shadow-2xs hover:bg-[#E5DEC9]"
          nativeButton={false}
          render={<Link href="/" />}
        >
          <House className="size-5" />
        </Button>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-12">
        <div className="w-full max-w-4xl">
          <div className="pl-6">
            <span className="inline-block rounded-t-xl border border-b-0 border-[#C9BFA9] bg-[#EFE9DD] px-6 py-2 text-xs font-bold tracking-wider text-[#2B2623]">
              LOGIN
            </span>
          </div>
          <div className="rounded-2xl border border-[#C9BFA9] bg-[#EFE9DD] p-4 shadow-md sm:p-6">
            <div className="rounded-xl border border-[#7A1E19]/25 bg-[#9E2B25]/10 p-3 sm:p-5">
              <LoginForm onLogin={setUser} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
