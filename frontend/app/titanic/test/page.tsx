import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { buttonVariants } from "@/components/ui/button";
import { PassengerList } from "../passenger-list";
import { TitanicToc } from "../titanic-toc";

export default function TitanicTestPage() {
  return (
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <AppHeader>
        <Link href="/titanic" className={buttonVariants({ variant: "ghost", size: "lg" })}>
          <ArrowLeft className="size-5" aria-hidden="true" />
          전 화면 이동
        </Link>
      </AppHeader>
      <main className="mx-auto w-full max-w-[70rem] flex-1 px-6 pb-10 pt-2">
        <TitanicToc />
        <PassengerList path="/titanic/test" title="테스트 데이터 (test.csv)" showSurvived={false} />
      </main>
    </div>
  );
}
