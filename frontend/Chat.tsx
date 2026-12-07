import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { api, ApiError } from "./api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

type ChatProps = {
  userEmail?: string;
  onHomeClick?: () => void;
  onLogout?: () => void;
  onUnauthorized?: () => void;
};

export function Chat({
  userEmail,
  onHomeClick,
  onLogout,
  onUnauthorized,
}: ChatProps = {}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const conversation = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending]);

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || sending) return;

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const { answer } = await api<ChatResponse>("/chat", { question: text });
      setMessages((previous) => [
        ...previous,
        { role: "Damby", text: answer },
      ]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized?.();
        return;
      }
      setMessages((previous) => [
        ...previous,
        {
          role: "오류",
          text: err instanceof Error ? err.message : "백엔드에 연결할 수 없습니다.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto flex h-dvh max-w-[760px] flex-col px-3 py-2">
      <header className="flex items-center justify-between gap-2 border-b pb-3 pt-2">
        <div className="flex items-center gap-2">
          {onHomeClick && (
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
          )}
          <h1 className="text-xl font-bold">Ask Damby</h1>
        </div>
        {(userEmail || onLogout) && (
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
                {userEmail && (
                  <div className="truncate border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
                    {userEmail}
                  </div>
                )}
                {onLogout && (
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
                )}
              </div>
            )}
          </div>
        )}
      </header>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        className="min-h-0 flex-1 overflow-y-auto py-3 [overflow-wrap:anywhere]"
      >
        {messages.map((message, index) => (
          <article
            key={index}
            aria-label={message.role === "나" ? "내 질문" : message.role}
            style={{
              marginBlock: message.role === "나" ? "24px 12px" : "0 24px",
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
              ...(message.role === "나" && {
                width: "fit-content",
                maxWidth: "80%",
                marginLeft: "auto",
                background: "#edf2f7",
                borderRadius: 12,
                padding: "8px 12px",
              }),
            }}
          >
            {message.role !== "나" && <strong>{message.role}</strong>}
            <div>{message.text}</div>
          </article>
        ))}
        {sending && (
          <p className="text-sm text-muted-foreground">
            Damby가 답변을 준비하고 있습니다.
          </p>
        )}
      </section>
      <form
        onSubmit={sendQuestion}
        className="flex items-center gap-2 border-t py-3"
      >
        <label htmlFor="question" className="shrink-0 text-sm font-medium">
          질문
        </label>
        <Input
          id="question"
          placeholder="질문을 입력하세요"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          className="min-w-0 flex-1"
        />
        <Button disabled={sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </main>
  );
}
