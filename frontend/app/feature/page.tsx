import Link from "next/link";
import { ChevronRight } from "@/components/pixel-icons";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { FeatureUpload } from "./feature-upload";

export default function FeaturePage() {
  return (
    <AuthGate adminOnly>
      <div className="flex min-h-svh flex-col">
        <AppHeader />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-16 pt-6 md:px-10">
          <nav aria-label="현재 위치" className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">홈</Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <Link href="/admin" className="hover:text-foreground">Admin</Link>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <span aria-current="page" className="font-semibold text-foreground">피처 작업</span>
          </nav>

          <section aria-labelledby="feature-title" className="pixel-box min-h-[460px] flex-1 p-4 sm:p-6">
            <header className="pixel-divider pb-4">
              <h1 id="feature-title" className="text-2xl font-medium tracking-tight sm:text-3xl">피처 작업</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                피처 엔지니어링에 사용할 CSV 또는 엑셀(.xlsx) 파일을 올려 주세요.
              </p>
            </header>
            <FeatureUpload />
          </section>
        </main>
      </div>
    </AuthGate>
  );
}
