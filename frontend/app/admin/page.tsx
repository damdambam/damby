"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "@/store/auth-store";

const ADMIN_TABS = [
  { id: "first", label: "First Tab" },
  { id: "second", label: "Second Tab" },
  { id: "third", label: "Third Tab" },
  { id: "fourth", label: "Fourth Tab" },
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
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      <AppHeader>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="채팅 화면으로 이동"
          nativeButton={false}
          render={<Link href="/chat" />}
        >
          <Search className="size-5" />
        </Button>
      </AppHeader>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pb-10 pt-2 md:px-12">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">Admin</h1>

        <Tabs defaultValue="first" orientation="vertical" className="flex-1 items-stretch gap-0">
          <TabsList variant="line" className="w-32 shrink-0 items-stretch pt-4 sm:w-36">
            {ADMIN_TABS.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id} className="px-3 py-2">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {ADMIN_TABS.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="min-h-[460px] rounded-lg border p-6">
              <h2 className="text-lg font-semibold text-slate-900">{tab.label}</h2>
              <p className="mt-2 text-sm text-slate-600">
                {userEmail} 계정으로 로그인된 관리자 화면입니다.
              </p>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
