import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CrystalBallIcon } from "@/src/shared/ui/pixel/icons/CrystalBallIcon";
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage";
import { PersonaForm } from "./persona-form";
import { PersonaMenuGrid } from "./persona-menu-grid";

export default function PersonaPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-12 px-6 pb-16 pt-8 md:px-10">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <GlassFolder
           
            tab={
              <>
                <CrystalBallIcon scale={1} />
                SAJU · FORTUNE ARCHIVE
              </>
            }
          >
            <Card className="flex-1 sm:p-2">
              <CardHeader className="flex items-center gap-3 pixel-divider">
                <CrystalBallIcon className="shrink-0" />
                <div>
                  <CardTitle className="text-xl font-semibold sm:text-2xl">사주 풀이</CardTitle>
                  <CardDescription>이름과 생년월일을 입력해 사주 정보를 조회하세요.</CardDescription>
                </div>
              </CardHeader>

              <CardContent className="pt-4">
                <PersonaForm />
              </CardContent>
            </Card>
          </GlassFolder>

          <div className="pixel-box lg:mt-9">
            <PixelScene id="glass-orb" preload className="h-full" />
          </div>
        </div>

        <PersonaMenuGrid />
      </main>
    </div>
  );
}
