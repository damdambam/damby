import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { ArrowUpRight, Search, Ship } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { CrystalBallIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FEATURES = [
  {
    title: "Quiz 01: 타이타닉에 승객은 총 몇명인가?",
    description: "Organize your tasks and goals effortlessly with AI-assisted prompts.",
    quiz: true,
  },
  {
    title: "Instant Answers",
    description: "Get quick responses and solutions whenever you hit a creative block.",
  },
  {
    title: "Seamless Sharing",
    description: "Collaborate with your team in real time with shared workspaces.",
  },
];

const FOOTER_LINKS = ["Privacy", "Terms", "Support", "Contact"];

const OPEN_LINK_CLASS =
  "inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline";

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      {/* Hero: 정물 이미지를 화면 전체에 깔고 좌우에 문구를 배치 */}
      <section className="relative isolate flex min-h-svh flex-col overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 top-64 -z-10 mask-t-from-75% mask-b-from-90% md:top-0 md:mask-t-from-100%">
          <Image
            src="/images/glass-arch.jpg"
            alt=""
            fill
            preload
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            className="object-cover"
          />
        </div>

        <AppHeader />

        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-6 pb-10 pt-8 md:px-10 md:pt-[24svh]">
          <div className="flex flex-col gap-3 md:flex-row md:justify-between">
            <h1 className="text-3xl font-medium uppercase leading-tight tracking-tight md:max-w-60 lg:max-w-72 lg:text-4xl">
              Your Everyday Questions, <span className="whitespace-nowrap">Ask Damby</span>
            </h1>
            <p className="max-w-sm text-sm leading-relaxed md:max-w-48 md:text-right lg:max-w-60 lg:text-base">
              Plan, collaborate, and organize your ideas inside neatly indexed folders.
            </p>
          </div>

          <Form
            action="/login"
            className="glass mx-auto mt-auto flex w-full max-w-lg items-center rounded-full p-1.5 pl-5"
          >
            <Input
              type="text"
              aria-label="질문 또는 검색어"
              placeholder="Ask me anything or search..."
              className="h-10 border-0 bg-none px-0 shadow-none focus-visible:ring-0"
            />
            <Button
              type="submit"
              size="icon-lg"
              aria-label="Search or ask"
              className="ml-2 [--tint:var(--color-peach)]"
            >
              <Search aria-hidden="true" />
            </Button>
          </Form>
        </div>
      </section>

      {/* Glass Folders */}
      <section className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-6 py-16 md:grid-cols-2 md:px-10">
        <GlassFolder
          tint="lavender"
          tab={
            <>
              <Ship className="size-3.5" aria-hidden="true" />
              <Link href="/titanic">TITANIC · ML PROJECT</Link>
            </>
          }
        >
          <Image
            src="/images/glass-ship.jpg"
            alt=""
            width={1400}
            height={1400}
            sizes="(min-width: 768px) 45vw, 90vw"
            className="aspect-[16/10] w-full rounded-2xl object-cover"
          />
          <div className="mt-5 flex flex-1 items-end justify-between gap-6">
            <p className="max-w-sm text-sm leading-relaxed">
              Explore survival predictions and model accuracy on the Titanic dataset.
            </p>
            <Link href="/titanic" className={`${OPEN_LINK_CLASS} shrink-0`}>
              Open Folder
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </GlassFolder>

        <GlassFolder
          tint="blush"
          tab={
            <>
              <CrystalBallIcon className="size-3.5" />
              <Link href="/persona">SAJU · FORTUNE READING</Link>
            </>
          }
        >
          <Image
            src="/images/glass-orb.jpg"
            alt=""
            width={1600}
            height={1000}
            sizes="(min-width: 768px) 45vw, 90vw"
            className="aspect-[16/10] w-full rounded-2xl object-cover"
          />
          <div className="mt-5 flex flex-1 items-end justify-between gap-6">
            <p className="max-w-sm text-sm leading-relaxed">
              Check your zodiac, five elements, and personalized fortune archive.
            </p>
            <Link href="/persona" className={`${OPEN_LINK_CLASS} shrink-0`}>
              Open Folder
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </GlassFolder>

        <GlassFolder tint="peach" tab="SMART PLANNING" className="md:col-span-2">
          <p className="text-lg font-medium">
            Organize your tasks and goals effortlessly with AI-assisted prompts.
          </p>
        </GlassFolder>

        <GlassFolder
          tint="sky"
          className="md:col-span-2"
          tab={<Link href="/login">INSTANT ANSWERS & WORKSPACE</Link>}
        >
          <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex flex-col items-start gap-2">
                <h2 className="font-semibold">{feature.title}</h2>
                {feature.quiz && (
                  <Button type="button" size="sm" className="[--tint:var(--color-mint)]">
                    정답 확인
                  </Button>
                )}
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </GlassFolder>
      </section>

      <footer className="px-6 pb-8 text-center text-xs text-muted-foreground">
        <div className="flex justify-center gap-4">
          {FOOTER_LINKS.map((label) => (
            <Link
              key={label}
              href={`#${label.toLowerCase()}`}
              className="underline underline-offset-4 hover:text-foreground"
            >
              {label}
            </Link>
          ))}
        </div>
        <p className="mt-2">© 2025 Ask Damby. All rights reserved.</p>
      </footer>
    </div>
  );
}
