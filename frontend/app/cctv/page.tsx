import { AppHeader } from "@/components/app-header";
import { CctvIcon } from "@/src/shared/ui/pixel/icons/CctvIcon";
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage";
import { CctvMap } from "./cctv-map";
import { CctvToc } from "./cctv-toc";

export default function CctvPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-8 md:px-10">
        <header className="mb-8 flex items-center gap-3">
          <CctvIcon className="shrink-0" />
          <div>
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">서울시 CCTV 지도</h1>
            <p className="text-sm text-muted-foreground">Seoul · CCTV, Crime and Population by District</p>
          </div>
        </header>

        <div className="pixel-box">
          <PixelScene id="glass-cctv" preload />
        </div>

        <div className="mt-6">
          <CctvToc />
        </div>

        <CctvMap />
      </main>
    </div>
  );
}
