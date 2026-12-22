import Link from "next/link";
import { ArrowLeft } from "@/components/pixel-icons";
import { AppHeader } from "@/components/app-header";
import { buttonVariants } from "@/components/ui/button";
import { PassengerList } from "../passenger-list";
import { TitanicToc } from "../titanic-toc";

export default function TitanicTestPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-6 md:px-10">
        <Link href="/titanic" className={buttonVariants({ variant: "outline", size: "lg", className: "float-left" })}>
          <ArrowLeft className="size-5" aria-hidden="true" />
          전 화면 이동
        </Link>
        <TitanicToc />
        <PassengerList path="/titanic/test" title="테스트 데이터 (test.csv)" showSurvived={false} />
      </main>
    </div>
  );
}
