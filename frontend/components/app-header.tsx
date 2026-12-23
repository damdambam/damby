"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CircleUserRound } from "@/components/pixel-icons";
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
import { useAuthStore } from "@/store/auth-store";

const NAV_ITEMS = [
  { label: "Chat", href: "/chat" },
  { label: "Titanic", href: "/titanic" },
  { label: "Saju", href: "/persona" },
  { label: "CCTV", href: "/cctv" },
] as const;

// 나무 데크 막대(높이 64px): 로고(홈) + 화면 메뉴 + 로그인/사용자 메뉴로 구성된 공통 상단 바
export function AppHeader() {
  const pathname = usePathname();
  const userEmail = useAuthStore((state) => state.userEmail);

  return (
    <header className="pixel-deck relative z-10 border-b-4 border-wood-700">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 px-4 md:h-15 md:flex-nowrap md:px-10">
        <Link
          href="/"
          aria-label="Ask Damby 홈으로 이동"
          className="mr-auto flex h-15 items-center bg-wood-500 px-2 font-pixel text-[24px] text-paper"
        >
          askdamby
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="order-last flex w-full items-center gap-2 pb-4 md:order-none md:w-auto md:pb-0"
        >
          {NAV_ITEMS.map(({ label, href }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Button
                key={label}
                variant={active ? "default" : "outline"}
                nativeButton={false}
                aria-current={active ? "page" : undefined}
                className="flex-1 px-2 sm:px-4 md:flex-none"
                render={<Link href={href} />}
              >
                {label}
              </Button>
            );
          })}
        </nav>

        <div className="flex items-center">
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
  const isAgent = useAuthStore((state) => state.isAgent);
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
        {!isAdmin && isAgent && <DropdownMenuItem render={<Link href="/admin" />}>PERSONA MANAGEMENT</DropdownMenuItem>}
        <DropdownMenuItem render={<Link href="/account/profile" />}>내 프로필 수정</DropdownMenuItem>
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
