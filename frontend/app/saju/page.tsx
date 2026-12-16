import Image from "next/image";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { CrystalBallIcon } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SajuForm } from "./saju-form";

export default function SajuPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <main className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-6 pb-16 pt-8 md:px-10 lg:grid-cols-[1.6fr_1fr]">
        <GlassFolder
          tint="blush"
          tab={
            <>
              <CrystalBallIcon className="size-3.5" />
              SAJU · FORTUNE ARCHIVE
            </>
          }
        >
          <Card className="sm:p-2">
            <CardHeader className="flex items-center gap-3 border-b">
              <CrystalBallIcon className="size-7" />
              <div>
                <CardTitle className="text-xl font-semibold sm:text-2xl">사주 풀이</CardTitle>
                <CardDescription>이름과 생년월일을 입력해 사주 정보를 조회하세요.</CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-4">
              <SajuForm />
            </CardContent>
          </Card>
        </GlassFolder>

        <Image
          src="/images/glass-orb.jpg"
          alt=""
          width={1600}
          height={1000}
          preload
          sizes="(min-width: 1024px) 60vw, 90vw"
          className="aspect-[16/10] w-full rounded-3xl object-cover shadow-[0_18px_30px_-18px_rgb(45_45_70/0.5)] lg:aspect-[8/7]"
        />
      </main>
    </div>
  );
}
