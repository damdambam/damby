"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound, House } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

const NAV_ITEMS = [
  { label: "Chat", href: "/chat" },
  { label: "Titanic", href: "/titanic" },
  { label: "Saju", href: "/saju" },
  { label: "CCTV", href: null }, // 아직 화면이 없는 비활성 항목
] as const;

const NAV_ITEM_CLASS = "rounded-full border border-transparent px-3 py-1.5 sm:px-4";

// 홈 버튼 + 화면 메뉴 + 로그인/사용자 메뉴로 구성된 공통 상단 바
export function AppHeader() {
  const pathname = usePathname();
  const userEmail = useAuthStore((state) => state.userEmail);

  return (
    <header className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-foreground/25 py-4 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="Ask Damby 홈으로 이동"
          className="flex items-center gap-2 justify-self-start text-lg font-semibold tracking-tight"
        >
          <House className="size-5" aria-hidden="true" />
          <span>Ask Damby</span>
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="order-last flex w-full items-center justify-center gap-1 text-sm font-medium md:order-none md:w-auto"
        >
          {NAV_ITEMS.map(({ label, href }) => {
            if (!href) {
              return (
                <span
                  key={label}
                  aria-disabled="true"
                  title="준비 중"
                  className={cn(NAV_ITEM_CLASS, "cursor-not-allowed text-foreground/55")}
                >
                  {label}
                </span>
              );
            }
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={label}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  NAV_ITEM_CLASS,
                  "transition-colors hover:bg-white/40",
                  active && "glass-button [--tint:var(--color-lavender)]",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex min-h-10 items-center justify-self-end">
          {userEmail && pathname !== "/" ? (
            <UserMenu userEmail={userEmail} />
          ) : (
            <Button variant="outline" nativeButton={false} render={<Link href="/login" />}>
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function UserMenu({ userEmail }: { userEmail: string }) {
  const router = useRouter();
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const logout = useAuthStore((state) => state.logout);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="icon-lg" aria-label="사용자 메뉴" />}
      >
        <CircleUserRound className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{userEmail}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {isAdmin && <DropdownMenuItem render={<Link href="/admin" />}>ADMIN</DropdownMenuItem>}
        <DropdownMenuItem
          onClick={async () => {
            await logout();
            router.replace("/");
          }}
        >
          로그아웃
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
