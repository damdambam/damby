import Link from "next/link";
import Form from "next/form";
import { House, Ship } from "lucide-react";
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

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-[#F6F2EA] text-[#2B2623]">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#D8CFC0] bg-[#EFE9DD]/80 px-6 py-4 md:px-10">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#2B2623] transition hover:text-[#6E5D4F]"
          >
            <House className="size-5" aria-hidden="true" />
            <span>Ask Damby</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm font-medium text-[#5C5248] sm:flex">
            <Link
              href="/titanic"
              className="flex items-center gap-1.5 underline-offset-4 hover:text-[#2B2623] hover:underline"
            >
              <Ship className="size-4" aria-hidden="true" />
              <span>Titanic</span>
            </Link>
            <Link
              href="/saju"
              className="flex items-center gap-1.5 underline-offset-4 hover:text-[#2B2623] hover:underline"
            >
              <CrystalBallIcon className="size-4" />
              <span>Saju</span>
            </Link>
            <Link href="#pricing" className="underline-offset-4 hover:text-[#2B2623] hover:underline">
              Pricing
            </Link>
            <Link href="#about" className="underline-offset-4 hover:text-[#2B2623] hover:underline">
              About
            </Link>
          </nav>
        </div>
        <Button
          variant="outline"
          className="rounded-full border-[#8C7B6B] bg-[#FBF9F5] px-5 text-[#2B2623] hover:bg-[#E5DEC9]"
          nativeButton={false}
          render={<Link href="/login" />}
        >
          Login
        </Button>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center px-6 pb-10 pt-14 text-center md:pt-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7D6E5D]">
          CURATED ARCHIVE · ASK DAMBY
        </p>
        <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-[#2B2623] sm:text-4xl md:text-5xl">
          Your Everyday Questions, Ask Damby
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[#6B5E52] sm:text-base">
          Plan, collaborate, and organize your ideas inside neatly indexed folders.
        </p>

        <Form
          action="/login"
          className="mt-8 flex w-full max-w-lg items-center rounded-full border border-[#C9BFA9] bg-[#FBF9F5] p-1.5 pl-5 shadow-sm"
        >
          <Input
            type="text"
            placeholder="Ask me anything or search..."
            className="h-8 border-0 bg-transparent px-0 text-[#2B2623] shadow-none placeholder:text-[#9A8E80] focus-visible:ring-0"
          />
          <Button
            type="submit"
            size="icon"
            aria-label="Search or ask"
            className="ml-2 shrink-0 rounded-full bg-[#2B2623] text-[#FBF9F5] hover:bg-[#4A413B]"
          />
        </Form>
      </section>

      {/* Stacked Vintage File Folders */}
      <section className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-4">
        <div className="relative mx-auto flex flex-col">
          {/* Folder 1: Olive / Mustard */}
          <div className="relative z-10">
            <div className="inline-block rounded-t-xl border border-b-0 border-[#9D973E] bg-[#C4BE5A] px-5 py-2 text-xs font-bold tracking-wider text-[#2B2623] shadow-xs">
              SMART PLANNING
            </div>
            <div className="rounded-b-2xl rounded-tr-2xl border border-[#9D973E] bg-[#C4BE5A] px-6 pb-10 pt-5 shadow-sm">
              <p className="text-sm font-medium text-[#2B2623]/90">
                Organize your tasks and goals effortlessly with AI-assisted prompts.
              </p>
            </div>
          </div>

          {/* Folder 2: Dusty Rose (Titanic) */}
          <div className="relative z-20 -mt-5">
            <div className="flex justify-end pr-6">
              <Link
                href="/titanic"
                className="inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-[#C7A1A4] bg-[#E8C6C8] px-5 py-2 text-xs font-bold tracking-wider text-[#2B2623] shadow-xs transition hover:bg-[#DFB6B9]"
              >
                <Ship className="size-3.5" aria-hidden="true" />
                <span>TITANIC · ML PROJECT</span>
              </Link>
            </div>
            <div className="rounded-2xl border border-[#C7A1A4] bg-[#E8C6C8] px-6 pb-10 pt-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-[#2B2623]/90">
                  Explore survival predictions and model accuracy on the Titanic dataset.
                </p>
                <Link
                  href="/titanic"
                  className="text-xs font-bold underline underline-offset-4 hover:text-[#5C3A3D]"
                >
                  Open Folder →
                </Link>
              </div>
            </div>
          </div>

          {/* Folder 3: Terracotta / Burgundy (Saju) */}
          <div className="relative z-30 -mt-5">
            <div className="pl-6">
              <Link
                href="/saju"
                className="inline-flex items-center gap-1.5 rounded-t-xl border border-b-0 border-[#7A1E19] bg-[#9E2B25] px-5 py-2 text-xs font-bold tracking-wider text-[#FBF9F5] shadow-xs transition hover:bg-[#8A241F]"
              >
                <CrystalBallIcon className="size-3.5" />
                <span>SAJU · FORTUNE READING</span>
              </Link>
            </div>
            <div className="rounded-2xl border border-[#7A1E19] bg-[#9E2B25] px-6 pb-10 pt-5 text-[#FBF9F5] shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-[#FBF9F5]/90">
                  Check your zodiac, five elements, and personalized fortune archive.
                </p>
                <Link
                  href="/saju"
                  className="text-xs font-bold underline underline-offset-4 hover:text-[#E8C6C8]"
                >
                  Open Folder →
                </Link>
              </div>
            </div>
          </div>

          {/* Folder 4: Warm Cream (Front Folder with Feature Cards) */}
          <div className="relative z-40 -mt-5">
            <div className="flex justify-center">
              <Link
                href="/login"
                className="inline-block rounded-t-xl border border-b-0 border-[#C9BFA9] bg-[#EFE9DD] px-6 py-2 text-xs font-bold tracking-wider text-[#2B2623] shadow-xs transition hover:bg-[#E5DEC9]"
              >
                INSTANT ANSWERS & WORKSPACE
              </Link>
            </div>
            <div className="rounded-2xl border border-[#C9BFA9] bg-[#EFE9DD] px-6 py-7 shadow-md">
              <div className="grid gap-4 sm:grid-cols-3">
                {FEATURES.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex flex-col items-start gap-2 rounded-xl border border-[#D8CFC0] bg-[#FBF9F5] p-4"
                  >
                    <h3 className="text-sm font-bold text-[#2B2623]">{feature.title}</h3>
                    {feature.quiz && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-[#C9BFA9] bg-[#EFE9DD] text-[#2B2623] hover:bg-[#E5DEC9]"
                      >
                        정답 확인
                      </Button>
                    )}
                    <p className="text-xs leading-relaxed text-[#6B5E52]">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#D8CFC0] bg-[#EFE9DD]/70 px-6 py-6 text-center text-xs text-[#6B5E52]">
        <div className="flex justify-center gap-4">
          {FOOTER_LINKS.map((label) => (
            <Link key={label} href={`#${label.toLowerCase()}`} className="underline hover:text-[#2B2623]">
              {label}
            </Link>
          ))}
        </div>
        <p className="mt-2">© 2025 Ask Damby. All rights reserved.</p>
      </footer>
    </div>
  );
}
