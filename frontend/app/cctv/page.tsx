import Image from "next/image";
import { Cctv } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { CctvMap } from "./cctv-map";
import { CctvToc } from "./cctv-toc";

export default function CctvPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-8 md:px-10">
        <header className="mb-8 flex items-center gap-3">
          <Cctv className="size-8 shrink-0" aria-hidden="true" />
          <div>
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">서울시 CCTV 지도</h1>
            <p className="text-sm text-muted-foreground">Seoul · CCTV, Crime and Population by District</p>
          </div>
        </header>

        <Image
          src="/images/glass-cctv.jpg"
          alt=""
          width={2100}
          height={700}
          preload
          sizes="(min-width: 1280px) 1200px, 100vw"
          className="aspect-[3/1] w-full rounded-3xl object-cover shadow-[0_18px_30px_-18px_rgb(45_45_70/0.5)]"
        />

        <div className="mt-6">
          <CctvToc />
        </div>

        <CctvMap />
      </main>
    </div>
  );
}
