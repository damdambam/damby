import Link from "next/link";
import Form from "next/form";
import { House, Ship } from "lucide-react";
import { CrystalBallIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 md:px-10">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 transition hover:text-slate-700"
          >
            <House className="size-5" aria-hidden="true" />
            <span>Ask Damby</span>
          </Link>
          <nav className="hidden items-center gap-5 text-sm text-slate-600 sm:flex">
            <Link href="/titanic" className="flex items-center gap-1.5 underline-offset-4 hover:text-slate-900 hover:underline">
              <Ship className="size-4" aria-hidden="true" />
              <span>Titanic</span>
            </Link>
            <Link href="/saju" className="flex items-center gap-1.5 underline-offset-4 hover:text-slate-900 hover:underline">
              <CrystalBallIcon className="size-4" />
              <span>Saju</span>
            </Link>
            <Link href="#pricing" className="underline-offset-4 hover:underline">
              Pricing
            </Link>
            <Link href="#about" className="underline-offset-4 hover:underline">
              About
            </Link>
          </nav>
        </div>
        <Button variant="outline" className="rounded-full px-5" nativeButton={false} render={<Link href="/login" />}>
          Login
        </Button>
      </header>

      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center border-b border-slate-200 bg-slate-200/75 px-6 py-20 text-center md:py-28">
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
          Your Everyday Questions, Ask Damby
        </h1>
        <p className="mt-4 max-w-xl text-base text-slate-600">
          Plan, collaborate, and execute with clarity and ease.
        </p>

        <Form
          action="/login"
          className="mt-10 flex w-full max-w-lg items-center rounded-full border border-slate-300 bg-white p-1.5 pl-5 shadow-sm"
        >
          <Input
            type="text"
            placeholder="Ask me anything or search..."
            className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
          <Button type="submit" size="icon" aria-label="Search or ask" className="ml-2 shrink-0 rounded-full" />
        </Form>
      </section>

      {/* Features Section */}
      <section className="mx-auto w-full max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-center text-xl font-bold text-slate-900 sm:text-2xl">
          Everything you need to succeed
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <div className="mb-2 size-9 rounded-md bg-slate-200" />
                <CardTitle className="font-semibold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-start gap-2">
                {feature.quiz && (
                  <Button type="button" variant="outline" size="sm">
                    정답 확인
                  </Button>
                )}
                <p className="text-sm leading-relaxed text-slate-600">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-8 text-center text-xs text-slate-500">
        <div className="flex justify-center gap-4">
          {FOOTER_LINKS.map((label) => (
            <Link key={label} href={`#${label.toLowerCase()}`} className="underline hover:text-slate-700">
              {label}
            </Link>
          ))}
        </div>
        <p className="mt-3">© 2025 Brand Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
