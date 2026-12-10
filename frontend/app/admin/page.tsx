"use client";

import Link from "next/link";
import { LayoutDashboard, MessageSquare, Search, Settings, Ship, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { CrystalBallIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/store/auth-store";

const ADMIN_TABS = [
  { id: "first", label: "First Tab", tabColor: "bg-[#EFE9DD] border-[#C9BFA9] text-[#2B2623]" },
  { id: "second", label: "Second Tab", tabColor: "bg-[#E8C6C8] border-[#C7A1A4] text-[#2B2623]" },
  { id: "third", label: "Third Tab", tabColor: "bg-[#C4BE5A] border-[#9D973E] text-[#2B2623]" },
  { id: "fourth", label: "Fourth Tab", tabColor: "bg-[#9E2B25] border-[#7A1E19] text-[#FBF9F5]" },
] as const;

export default function AdminPage() {
  return (
    <AuthGate>
      <AdminContent />
    </AuthGate>
  );
}

function AdminContent() {
  const userEmail = useAuthStore((state) => state.userEmail);

  return (
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <AppHeader>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="채팅 화면으로 이동"
          className="rounded-xl border border-[#D8CFC0] bg-[#EFE9DD] text-[#2B2623] shadow-2xs hover:bg-[#E5DEC9]"
          nativeButton={false}
          render={<Link href="/chat" />}
        >
          <Search className="size-5" />
        </Button>
      </AppHeader>

      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-6 pb-10 pt-2 md:px-10">
        {/* Left Vertical Circular Sidebar (PPT Slide 3) */}
        <aside
          aria-label="관리자 빠른 이동"
          className="hidden flex-col items-center gap-4 rounded-2xl border border-[#D8CFC0] bg-[#EFE9DD]/90 px-3 py-5 shadow-xs sm:flex"
        >
          <Link
            href="/admin"
            title="Admin Overview"
            className="flex size-10 items-center justify-center rounded-full border border-[#7A1E19] bg-[#9E2B25] text-[#FBF9F5] shadow-2xs transition hover:scale-105"
          >
            <LayoutDashboard className="size-4" />
          </Link>
          <Link
            href="/titanic"
            title="Titanic"
            className="flex size-10 items-center justify-center rounded-full border border-[#9D973E] bg-[#C4BE5A] text-[#2B2623] shadow-2xs transition hover:scale-105"
          >
            <Ship className="size-4" />
          </Link>
          <Link
            href="/saju"
            title="Saju"
            className="flex size-10 items-center justify-center rounded-full border border-[#C7A1A4] bg-[#E8C6C8] text-[#2B2623] shadow-2xs transition hover:scale-105"
          >
            <CrystalBallIcon className="size-4" />
          </Link>
          <Link
            href="/chat"
            title="Personal Assistant Chat"
            className="flex size-10 items-center justify-center rounded-full border border-[#2B2623] bg-[#2B2623] text-[#FBF9F5] shadow-2xs transition hover:scale-105"
          >
            <MessageSquare className="size-4" />
          </Link>
          <span
            title="Settings"
            className="flex size-10 items-center justify-center rounded-full border border-[#C9BFA9] bg-[#FBF9F5] text-[#2B2623] shadow-2xs"
          >
            <Settings className="size-4" />
          </span>
        </aside>

        {/* Right File Folder Area */}
        <section className="flex flex-1 flex-col">
          <div className="mb-4 flex items-baseline justify-between">
            <h1 className="text-3xl font-bold tracking-tight text-[#2B2623]">Admin</h1>
            <span className="text-xs font-medium tracking-wider text-[#7D6E5D]">
              ARCHIVE WORKSPACE
            </span>
          </div>

          <Tabs defaultValue="first" className="flex flex-1 flex-col gap-0">
            <TabsList className="h-auto justify-start gap-1.5 bg-transparent p-0 pl-4">
              {ADMIN_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={`rounded-t-xl rounded-b-none border border-b-0 px-5 py-2 text-xs font-bold tracking-wide shadow-none data-[state=inactive]:opacity-75 ${tab.tabColor}`}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {ADMIN_TABS.map((tab) => (
              <TabsContent
                key={tab.id}
                value={tab.id}
                className="min-h-[460px] flex-1 rounded-2xl border border-[#C9BFA9] bg-[#EFE9DD] p-5 shadow-md"
              >
                <div className="h-full rounded-xl border border-[#D8CFC0] bg-[#FBF9F5] p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7D6E5D]">
                    <Sparkles className="size-3.5" />
                    <span>Active Folder</span>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-[#2B2623]">{tab.label}</h2>
                  <p className="mt-2 text-sm text-[#6B5E52]">
                    {userEmail} 계정으로 로그인된 관리자 파일 폴더 화면입니다.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <Link
                      href="/titanic"
                      className="rounded-xl border border-[#C7A1A4] bg-[#E8C6C8]/60 p-4 text-left transition hover:bg-[#E8C6C8]"
                    >
                      <p className="text-xs font-bold text-[#2B2623]">TITANIC</p>
                      <p className="mt-1 text-xs text-[#5C5248]">
                        생존자 예측 및 데이터 요약 보기
                      </p>
                    </Link>
                    <Link
                      href="/saju"
                      className="rounded-xl border border-[#9D973E] bg-[#C4BE5A]/50 p-4 text-left transition hover:bg-[#C4BE5A]/80"
                    >
                      <p className="text-xs font-bold text-[#2B2623]">SAJU</p>
                      <p className="mt-1 text-xs text-[#5C5248]">
                        생년월일 기반 사주 조회 열기
                      </p>
                    </Link>
                    <Link
                      href="/chat"
                      className="rounded-xl border border-[#C9BFA9] bg-[#EFE9DD] p-4 text-left transition hover:bg-[#E5DEC9]"
                    >
                      <p className="text-xs font-bold text-[#2B2623]">CHAT</p>
                      <p className="mt-1 text-xs text-[#5C5248]">
                        Ask Damby 대화 시작하기
                      </p>
                    </Link>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </section>
      </main>
    </div>
  );
}
