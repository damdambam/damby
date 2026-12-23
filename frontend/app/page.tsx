import Link from "next/link";
import Form from "next/form";
import { ArrowUpRight, Search } from "@/components/pixel-icons";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TownScene } from "@/src/features/town/components/TownScene";
import { CrystalBallIcon } from "@/src/shared/ui/pixel/icons/CrystalBallIcon";
import { ShipIcon } from "@/src/shared/ui/pixel/icons/ShipIcon";
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage";
import { PixelPanel } from "@/src/shared/ui/pixel/PixelPanel";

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
      <AppHeader />
      <TownScene />

      <div className="mx-auto w-full max-w-7xl px-6 pt-10 md:px-10">
        <PixelPanel>
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <h1 className="text-3xl leading-tight uppercase md:max-w-xl lg:text-4xl">
              Your Everyday Questions, <span className="whitespace-nowrap">Ask Damby</span>
            </h1>
            <p className="max-w-sm text-sm leading-relaxed">
              Plan, collaborate, and organize your ideas inside neatly indexed folders.
            </p>
          </div>

          <Form action="/login" className="mt-6 flex w-full max-w-lg items-center gap-3">
            <Input type="text" aria-label="질문 또는 검색어" placeholder="Ask me anything or search..." />
            <Button type="submit" size="icon-lg" aria-label="Search or ask">
              <Search aria-hidden="true" />
            </Button>
          </Form>
        </PixelPanel>
      </div>

      {/* 프로젝트 카드 */}
      <section className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-6 py-10 md:grid-cols-2 md:px-10">
        <GlassFolder
         
          tab={
            <>
              <ShipIcon scale={1} />
              <Link href="/titanic">TITANIC · ML PROJECT</Link>
            </>
          }
        >
          <PixelScene id="glass-ship" ground="sea" />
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
         
          tab={
            <>
              <CrystalBallIcon scale={1} />
              <Link href="/persona">SAJU · FORTUNE READING</Link>
            </>
          }
        >
          <PixelScene id="glass-orb" />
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

        <GlassFolder tab="SMART PLANNING" className="md:col-span-2">
          <p className="text-lg font-medium">
            Organize your tasks and goals effortlessly with AI-assisted prompts.
          </p>
        </GlassFolder>

        <GlassFolder
         
          className="md:col-span-2"
          tab={<Link href="/login">INSTANT ANSWERS & WORKSPACE</Link>}
        >
          <div className="grid gap-6 sm:grid-cols-3 sm:gap-8">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex flex-col items-start gap-2">
                <h2 className="font-semibold">{feature.title}</h2>
                {feature.quiz && (
                  <Button type="button" size="sm">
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
