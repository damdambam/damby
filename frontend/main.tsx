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
              Quiz 01: 타이타닉에 승객은 총 몇명인가?
            </h3>
            <button
              type="button"
              style={{
                background: "transparent",
                border: "1px solid currentColor",
                color: "inherit",
                padding: "4px 8px",
              }}
            >
              정답 확인
            </button>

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

const ADMIN_TABS = [
  { id: "first", label: "First Tab" },
  { id: "second", label: "Second Tab" },
  { id: "third", label: "Third Tab" },
  { id: "fourth", label: "Fourth Tab" },
] as const;

type AdminTabId = (typeof ADMIN_TABS)[number]["id"];

function AdminPage({
  userEmail,
  onHomeClick,
  onChatClick,
  onLogout,
}: {
  userEmail: string;
  onHomeClick: () => void;
  onChatClick: () => void;
  onLogout: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>("first");

  return (
    <div className="flex min-h-svh flex-col bg-white text-slate-900">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-6 py-4 md:px-10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onHomeClick}
            aria-label="홈으로 이동"
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-800 transition hover:bg-slate-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
              <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onChatClick}
            aria-label="채팅 화면으로 이동"
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-800 transition hover:bg-slate-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="사용자 메뉴"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-800 transition hover:bg-slate-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="10" r="3" />
              <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-md">
              <div className="truncate border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
                {userEmail}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
                className="w-full px-4 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
              >
                로그아웃
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pb-10 pt-2 md:px-12">
        <h1 className="mb-6 text-3xl font-bold tracking-tight text-slate-900">
          Admin
        </h1>

        <div className="flex flex-1 items-stretch">
          {/* Left Vertical Tabs */}
          <div className="flex w-32 shrink-0 flex-col pt-4 sm:w-36">
            {ADMIN_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`border border-r-0 border-slate-400 px-3 py-2 text-left text-sm transition ${isActive
                      ? "bg-white font-semibold text-slate-900"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300/70"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Right Content Box */}
          <div className="min-h-[460px] flex-1 border border-slate-400 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {ADMIN_TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {userEmail} 계정으로 로그인된 관리자 화면입니다.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

type View = "landing" | "login" | "admin" | "chat";

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [view, setView] = useState<View>("landing");

  useEffect(() => {
    let cancelled = false;
    api<{ email: string }>("/me")
      .then((user) => {
        if (!cancelled) {
          setUserEmail(user.email);
          setView("admin");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setUserEmail(null);
          setView("landing");
        }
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
      setView("landing");
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-muted text-sm text-muted-foreground">
        로그인 상태 확인 중...
      </div>
    );
  }

  if (view === "chat" && userEmail) {
    return (
      <Chat
        userEmail={userEmail}
        onHomeClick={() => setView("landing")}
        onLogout={handleLogout}
        onUnauthorized={() => {
          setUserEmail(null);
          setView("landing");
        }}
      />
    );
  }

  if (view === "admin" && userEmail) {
    return (
      <AdminPage
        userEmail={userEmail}
        onHomeClick={() => setView("landing")}
        onChatClick={() => setView("chat")}
        onLogout={handleLogout}
      />
    );
  }

  if (view === "login") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-6 md:p-10">
        <div className="w-full max-w-sm md:max-w-4xl">
          <LoginForm
            onLogin={(email) => {
              setUserEmail(email);
              setView("admin");
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <LandingPage
      onLoginClick={() => setView(userEmail ? "admin" : "login")}
    />
  );
}

createRoot(document.getElementById("root")!).render(<App />);
