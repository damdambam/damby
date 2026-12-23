"use client";

import Link from "next/link";
import { FileSpreadsheet, LayoutDashboard, MessageSquare, Search, Settings, Ship, Sparkles } from "@/components/pixel-icons";
import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toast";
import { OfficeMap } from "@/src/features/agent-office/components/OfficeMap";
import { AGENTS } from "@/src/features/agent-office/data/agents";
import { ZONES } from "@/src/features/agent-office/data/zones";
import type { OfficeAssets } from "@/src/features/agent-office/lib/office-assets";
import { TeamOffice } from "@/src/features/persona-office/components/TeamOffice";
import { CrystalBallIcon } from "@/src/shared/ui/pixel/icons/CrystalBallIcon";
import { useAuthStore } from "@/store/auth-store";
import { AddressList } from "./address-list";
import { EmailDialog } from "./email-dialog";
import { UserDialog } from "./user-dialog";

const ADMIN_TABS = [
  { id: "first", label: "First Tab" },
  { id: "agent-office", label: "Agent Office" },
  { id: "persona", label: "Persona Management" },
  { id: "address-list", label: "Address List" },
] as const;

type AdminContentProps = { agentAssets: OfficeAssets; personaAssets: OfficeAssets };

export function AdminContent({ agentAssets, personaAssets }: AdminContentProps) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  // 팀원은 Persona Management 탭만 볼 수 있습니다. Agent Office는 관리자만 봅니다.
  const tabs = isAdmin ? ADMIN_TABS : ADMIN_TABS.filter((tab) => tab.id === "persona");

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />
      <Toaster />

      <main className="mx-auto flex w-full max-w-[1720px] flex-1 gap-6 px-6 pb-16 pt-8 md:px-10">
        {/* Left Vertical Circular Sidebar (PPT Slide 3) */}
        {isAdmin && (
          <aside
            aria-label="관리자 빠른 이동"
            className="hidden pixel-box flex-col items-center gap-4 self-start px-3 py-5 sm:flex"
          >
            <Link
              href="/admin"
              title="Admin Overview"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <LayoutDashboard className="size-4" />
            </Link>
            <Link
              href="/titanic"
              title="Titanic"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <Ship className="size-4" />
            </Link>
            <Link
              href="/persona"
              title="Saju"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <CrystalBallIcon scale={1} />
            </Link>
            <Link
              href="/chat"
              title="Personal Assistant Chat"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <MessageSquare className="size-4" />
            </Link>
            <Link
              href="/feature"
              title="Featuring"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <FileSpreadsheet className="size-4" />
            </Link>
            <EmailDialog />
            <UserDialog />
            <span
              title="Settings"
              className="pixel-btn flex size-10 items-center justify-center"
            >
              <Settings className="size-4" />
            </span>
          </aside>
        )}

        {/* Right File Folder Area */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{isAdmin ? "Admin" : "Persona Management"}</h1>
            {isAdmin && (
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
            )}
          </div>

          <Tabs defaultValue={tabs[0].id} className="flex flex-1 flex-col gap-4">
            <TabsList className="flex-wrap justify-start gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-auto">
              {tabs.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="h-9 flex-none px-5 hover:bg-secondary data-active:pixel-btn data-active:bg-roof-500 data-active:text-paper"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map((tab) => (
              <TabsContent
                key={tab.id}
                value={tab.id}
                className="pixel-box min-h-[460px] flex-1 p-4 sm:p-6"
              >
                {tab.id === "agent-office" ? (
                  <OfficeMap title="에이전트 사무실" entities={AGENTS} zones={ZONES} assets={agentAssets} />
                ) : tab.id === "persona" ? (
                  <TeamOffice assets={personaAssets} />
                ) : tab.id === "address-list" ? (
                  <AddressList />
                ) : (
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
                        className="pixel-box p-5 text-left hover:[--panel:var(--sand-100)]"
                      >
                        <p className="text-sm font-semibold">TITANIC</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          생존자 예측 및 데이터 요약 보기
                        </p>
                      </Link>
                      <Link
                        href="/persona"
                        className="pixel-box p-5 text-left hover:[--panel:var(--sand-100)]"
                      >
                        <p className="text-sm font-semibold">SAJU</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          생년월일 기반 사주 조회 열기
                        </p>
                      </Link>
                      <Link
                        href="/chat"
                        className="pixel-box p-5 text-left hover:[--panel:var(--sand-100)]"
                      >
                        <p className="text-sm font-semibold">CHAT</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Ask Damby 대화 시작하기
                        </p>
                      </Link>
                    </div>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </section>
      </main>
    </div>
  );
}
