import { AppHeader } from "@/components/app-header";
import { CrystalBallIcon } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SajuForm } from "./saju-form";

export default function SajuPage() {
  return (
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <AppHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-10 pt-2">
        <div className="pl-6">
          <span className="inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-[#C7A1A4] bg-[#E8C6C8] px-5 py-2 text-xs font-bold tracking-wider text-[#2B2623]">
            <CrystalBallIcon className="size-3.5" />
            SAJU · FORTUNE ARCHIVE
          </span>
        </div>

        <section className="rounded-2xl border border-[#C7A1A4] bg-[#E8C6C8]/75 p-4 shadow-md sm:p-6">
          <Card className="rounded-xl border-[#D8CFC0] bg-[#FBF9F5] shadow-none sm:p-2">
            <CardHeader className="flex items-center gap-3 border-b border-[#E5DEC9]">
              <CrystalBallIcon className="size-7 text-[#9E2B25]" />
              <div>
                <CardTitle className="text-xl font-bold text-[#2B2623] sm:text-2xl">
                  사주 풀이
                </CardTitle>
                <CardDescription className="text-[#6B5E52]">
                  이름과 생년월일을 입력해 사주 정보를 조회하세요.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-4">
              <SajuForm />
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
