// main tsx file

import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { api } from "@/api";
import { Chat } from "./Chat";
import { LoginForm } from "@/components/login-form";

function LandingPage({ onLoginClick }: { onLoginClick: () => void }) {
  return (
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 md:px-10">
        <div className="flex items-center gap-6">
          <span className="text-base font-bold tracking-tight">[ Ask Damby ]</span>
          <nav className="hidden items-center gap-5 text-sm text-slate-600 sm:flex">
            <a href="#product" className="underline-offset-4 hover:underline">
              Product
            </a>
            <a href="#solutions" className="underline-offset-4 hover:underline">
              Solutions
            </a>
            <a href="#pricing" className="underline-offset-4 hover:underline">
              Pricing
            </a>
            <a href="#about" className="underline-offset-4 hover:underline">
              About
            </a>
          </nav>
        </div>
        <button
          type="button"
          onClick={onLoginClick}
          className="rounded-full border border-slate-300 bg-white px-5 py-1.5 text-sm font-medium text-slate-800 shadow-xs transition hover:bg-slate-50"
        >
          Login
        </button>
      </header>

      {/* Hero Section */}
      <section className="flex flex-1 flex-col items-center justify-center border-b border-slate-200 bg-slate-200/75 px-6 py-20 text-center md:py-28">
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
          Your Everyday Questions, Ask Damby
        </h1>
        <p className="mt-4 max-w-xl text-base text-slate-600">
          Plan, collaborate, and execute with clarity and ease.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onLoginClick();
          }}
          className="mt-10 flex w-full max-w-lg items-center rounded-full border border-slate-300 bg-white p-1.5 pl-5 shadow-sm"
        >
          <input
            type="text"
            placeholder="Ask me anything or search..."
            className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search or ask"
            className="ml-2 h-8 w-8 shrink-0 rounded-full bg-slate-950 transition hover:bg-slate-800"
          />
        </form>
      </section>

      {/* Features Section */}
      <section className="mx-auto w-full max-w-5xl px-6 py-16 md:py-20">
        <h2 className="text-center text-xl font-bold text-slate-900 sm:text-2xl">
          Everything you need to succeed
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 h-9 w-9 rounded-md bg-slate-200" />
            <h3 className="text-base font-semibold text-slate-900">
              Smart Planning
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Organize your tasks and goals effortlessly with AI-assisted
              prompts.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 h-9 w-9 rounded-md bg-slate-200" />
            <h3 className="text-base font-semibold text-slate-900">
              Instant Answers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Get quick responses and solutions whenever you hit a creative
              block.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 h-9 w-9 rounded-md bg-slate-200" />
            <h3 className="text-base font-semibold text-slate-900">
              Seamless Sharing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Collaborate with your team in real time with shared workspaces.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-8 text-center text-xs text-slate-500">
        <div className="flex justify-center gap-4">
          <a href="#privacy" className="underline hover:text-slate-700">
            Privacy
          </a>
          <a href="#terms" className="underline hover:text-slate-700">
            Terms
          </a>
          <a href="#support" className="underline hover:text-slate-700">
            Support
          </a>
          <a href="#contact" className="underline hover:text-slate-700">
            Contact
          </a>
        </div>
        <p className="mt-3">© 2025 Brand Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api<{ email: string }>("/me")
      .then((user) => {
        if (!cancelled) setUserEmail(user.email);
      })
      .catch(() => {
        if (!cancelled) setUserEmail(null);
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogout() {
    try {
      await api("/logout", {});
    } finally {
      setUserEmail(null);
      setShowLogin(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-muted text-sm text-muted-foreground">
        로그인 상태 확인 중...
      </div>
    );
  }

  if (userEmail) {
    return (
      <Chat
        userEmail={userEmail}
        onLogout={handleLogout}
        onUnauthorized={() => setUserEmail(null)}
      />
    );
  }

  if (showLogin) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
        <div className="w-full max-w-sm md:max-w-4xl">
          <LoginForm onLogin={setUserEmail} />
        </div>
      </div>
    );
  }

  return <LandingPage onLoginClick={() => setShowLogin(true)} />;
}

createRoot(document.getElementById("root")!).render(<App />);
