import { Cctv } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { CctvMap } from "./cctv-map";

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

        <CctvMap />
      </main>
    </div>
  );
}
