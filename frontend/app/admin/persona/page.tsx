import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "@/components/pixel-icons";
import { PERSONA_MENUS } from "@/app/persona/persona-menus";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export default function PersonaManagementPage() {
  const readyCount = PERSONA_MENUS.filter(({ ready }) => ready).length;

  return (
    <AuthGate adminOnly allowAgent>
      <div className="flex min-h-svh flex-col">
        <AppHeader />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-6 md:px-10">
          <nav aria-label="현재 위치" className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">홈</Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span aria-current="page" className="font-semibold text-foreground">Persona Management</span>
          </nav>

          <section
            aria-labelledby="persona-management-title"
            className="pixel-box min-h-[460px] flex-1 p-4 tint-blush sm:p-6"
          >
            <header className="flex flex-wrap items-end justify-between gap-3 pixel-divider pb-4">
              <div>
                <h1 id="persona-management-title" className="text-2xl font-medium tracking-tight sm:text-3xl">
                  Persona Management
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  전체 {PERSONA_MENUS.length}개 · 운영 중 {readyCount}개 · 준비 중 {PERSONA_MENUS.length - readyCount}개
                </p>
              </div>
              <Link href="/persona" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Persona 화면 열기
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </header>

            <ul className="divide-y-2">
              {PERSONA_MENUS.map(({ slug, title, description, ready }) => (
                <li key={slug} className="flex items-center gap-4 py-3">
                  <Image
                    src={`/images/persona-${slug}.png`}
                    alt=""
                    width={96}
                    height={64}
                    className="h-16 w-24 shrink-0 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold">{title}</h2>
                    <p className="text-sm text-muted-foreground">{description}</p>
                  </div>
                  <Badge variant={ready ? "default" : "secondary"} className="h-6 px-2.5">
                    {ready ? "운영 중" : "준비 중"}
                  </Badge>
                  <Link
                    href={`/persona/${slug}`}
                    aria-label={`${title} 화면 열기`}
                    className={buttonVariants({ variant: "outline", size: "icon-lg" })}
                  >
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </AuthGate>
  );
}
