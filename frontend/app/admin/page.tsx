"use client";

import Link from "next/link";
import { FileSpreadsheet, LayoutDashboard, MessageSquare, Search, Settings, Ship, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { CrystalBallIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toast";
import { useAuthStore } from "@/store/auth-store";
import { EmailDialog } from "./email-dialog";

const ADMIN_TABS = [
  { id: "first", label: "First Tab", tint: "[--tint:var(--color-sky)]" },
  { id: "second", label: "Second Tab", tint: "[--tint:var(--color-blush)]" },
  { id: "third", label: "Third Tab", tint: "[--tint:var(--color-mint)]" },
  { id: "fourth", label: "Fourth Tab", tint: "[--tint:var(--color-peach)]" },
] as const;

export default function AdminPage() {
  return (
    <AuthGate adminOnly>
      <AdminContent />
    </AuthGate>
  );
}

function AdminContent() {
  const userEmail = useAuthStore((state) => state.userEmail);

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />
      <Toaster />

      <main className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-6 pb-16 pt-8 md:px-10">
        {/* Left Vertical Circular Sidebar (PPT Slide 3) */}
        <aside
          aria-label="관리자 빠른 이동"
          className="hidden glass flex-col items-center gap-4 self-start rounded-full px-3 py-5 sm:flex"
        >
          <Link
            href="/admin"
            title="Admin Overview"
            className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-peach)]"
          >
            <LayoutDashboard className="size-4" />
          </Link>
          <Link
            href="/titanic"
            title="Titanic"
            className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-lavender)]"
          >
            <Ship className="size-4" />
          </Link>
          <Link
            href="/persona"
            title="Saju"
            className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-blush)]"
          >
            <CrystalBallIcon className="size-4" />
          </Link>
          <Link
            href="/chat"
            title="Personal Assistant Chat"
            className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-sky)]"
          >
            <MessageSquare className="size-4" />
          </Link>
          <Link
            href="/feature"
            title="Featuring"
            className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-mint)]"
          >
            <FileSpreadsheet className="size-4" />
          </Link>
          <EmailDialog />
          <span
            title="Settings"
            className="glass-button flex size-10 items-center justify-center rounded-full border"
          >
            <Settings className="size-4" />
          </span>
        </aside>

        {/* Right File Folder Area */}
        <section className="flex flex-1 flex-col">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Admin</h1>
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-muted-foreground">ARCHIVE WORKSPACE</span>
              <Button
                variant="outline"
                size="icon-lg"
                aria-label="채팅 화면으로 이동"
                nativeButton={false}
                render={<Link href="/chat" />}
              >
                <Search className="size-5" />
              </Button>
            </div>
          </div>

          <Tabs defaultValue="first" className="flex flex-1 flex-col gap-4">
            <TabsList className="flex-wrap justify-start gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
              {ADMIN_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className={`h-9 flex-none rounded-full px-5 hover:bg-white/40 data-active:glass-button data-active:bg-(--tint) ${tab.tint}`}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {ADMIN_TABS.map((tab) => (
              <TabsContent
                key={tab.id}
                value={tab.id}
                className={`glass min-h-[460px] flex-1 rounded-3xl p-6 sm:p-8 ${tab.tint}`}
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <Sparkles className="size-3.5" />
                    <span>Active Folder</span>
                  </div>
                  <h2 className="mt-2 text-xl font-semibold">{tab.label}</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {userEmail} 계정으로 로그인된 관리자 파일 폴더 화면입니다.
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <Link
                      href="/titanic"
                      className="glass rounded-2xl p-5 text-left hover:brightness-[1.04] [--tint:var(--color-lavender)]"
                    >
                      <p className="text-sm font-semibold">TITANIC</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        생존자 예측 및 데이터 요약 보기
                      </p>
                    </Link>
                    <Link
                      href="/persona"
                      className="glass rounded-2xl p-5 text-left hover:brightness-[1.04] [--tint:var(--color-blush)]"
                    >
                      <p className="text-sm font-semibold">SAJU</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        생년월일 기반 사주 조회 열기
                      </p>
                    </Link>
                    <Link
                      href="/chat"
                      className="glass rounded-2xl p-5 text-left hover:brightness-[1.04] [--tint:var(--color-sky)]"
                    >
                      <p className="text-sm font-semibold">CHAT</p>
                      <p className="mt-1 text-sm text-muted-foreground">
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
