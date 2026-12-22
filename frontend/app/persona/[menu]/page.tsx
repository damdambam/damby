import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "@/components/pixel-icons";
import { AppHeader } from "@/components/app-header";
import { PERSONA_MENUS } from "../persona-menus";

export const dynamicParams = false;

export function generateStaticParams() {
  return PERSONA_MENUS.map(({ slug }) => ({ menu: slug }));
}

export default async function PersonaMenuPage({ params }: { params: Promise<{ menu: string }> }) {
  const { menu } = await params;
  const current = PERSONA_MENUS.find(({ slug }) => slug === menu);
  if (!current) notFound();

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-6 md:px-10">
        <nav aria-label="현재 위치" className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">홈</Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <Link href="/persona" className="hover:text-foreground">Saju</Link>
          <ChevronRight className="size-3.5" aria-hidden="true" />
          <span aria-current="page" className="font-semibold text-foreground">{current.title}</span>
        </nav>

        <section aria-labelledby="persona-menu-title" className="pixel-box min-h-[460px] flex-1 p-4 sm:p-6">
          <h1 id="persona-menu-title" className="text-2xl font-medium tracking-tight sm:text-3xl">
            {current.title}
          </h1>
        </section>
      </main>
    </div>
  );
}
