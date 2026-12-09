import { AppHeader } from "@/components/app-header";
import { CrystalBallIcon } from "@/components/icons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SajuForm } from "./saju-form";

export default function SajuPage() {
  return (
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      <AppHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        <Card className="rounded-3xl sm:p-2">
          <CardHeader className="flex items-center gap-3 border-b">
            <CrystalBallIcon className="size-7 text-slate-800" />
            <div>
              <CardTitle className="text-xl font-bold sm:text-2xl">사주 풀이</CardTitle>
              <CardDescription>이름과 생년월일을 입력해 사주 정보를 조회하세요.</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <SajuForm />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
