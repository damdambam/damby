"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { GlassFolder } from "@/components/glass-folder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export default function ChatPage() {
  const clearUser = useAuthStore((state) => state.clearUser);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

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
      setMessages((previous) => [...previous, { role: "Damby", text: answer }]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        // 미로그인 또는 세션 만료: 화면은 유지하고 로그인을 안내합니다.
        clearUser();
        setMessages((previous) => [
          ...previous,
          {
            role: "안내",
            text: "로그인 후 질문할 수 있습니다. 오른쪽 위 Login 버튼으로 로그인해 주세요.",
          },
        ]);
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
    <div className="flex min-h-dvh flex-col">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 pb-10 pt-8">
        <GlassFolder tint="sky" tab="PERSONAL ASSISTANT · CHAT" className="min-h-[520px] flex-1">
          <h1 className="text-2xl font-medium tracking-tight">Ask Damby</h1>
          <div className="mt-3 flex min-h-0 flex-1 flex-col">
            <section
              ref={conversation}
              role="log"
              aria-label="대화 기록"
              className="min-h-0 flex-1 overflow-y-auto py-2 [overflow-wrap:anywhere]"
            >
              {messages.map((message, index) => {
                const mine = message.role === "나";
                return (
                  <article
                    key={index}
                    aria-label={mine ? "내 질문" : message.role}
                    className={cn(
                      "whitespace-pre-wrap leading-relaxed",
                      mine
                        ? "glass mt-6 mb-3 ml-auto w-fit max-w-[80%] rounded-3xl rounded-br-md px-4 py-2.5 [--tint:var(--color-lavender)]"
                        : "glass mb-6 w-fit max-w-[90%] rounded-3xl rounded-bl-md px-4 py-2.5"
                    )}
                  >
                    {!mine && <strong>{message.role}</strong>}
                    <div>{message.text}</div>
                  </article>
                );
              })}
              {sending && (
                <p className="text-sm text-muted-foreground">Damby가 답변을 준비하고 있습니다.</p>
              )}
            </section>
            <form onSubmit={sendQuestion} className="flex items-center gap-2 border-t pt-4">
              <Label htmlFor="question" className="shrink-0">
                질문
              </Label>
              <Input
                id="question"
                placeholder="질문을 입력하세요"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                required
                className="min-w-0 flex-1"
              />
              <Button
                disabled={sending}
                type="submit"
                size="lg"
              >
                {sending ? "응답 대기 중" : "보내기"}
              </Button>
            </form>
          </div>
        </GlassFolder>
      </main>
    </div>
  );
}
