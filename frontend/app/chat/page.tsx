"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export default function ChatPage() {
  return (
    <AuthGate>
      <Chat />
    </AuthGate>
  );
}

function Chat() {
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
        // 세션 만료: 스토어를 비우면 AuthGate가 홈으로 이동시킵니다.
        clearUser();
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
      <AppHeader className="gap-2 border-b px-0 pb-3 pt-2 md:px-0">
        <h1 className="text-xl font-bold">Ask Damby</h1>
      </AppHeader>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        className="min-h-0 flex-1 overflow-y-auto py-3 [overflow-wrap:anywhere]"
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
                  ? "mt-6 mb-3 ml-auto w-fit max-w-[80%] rounded-xl bg-muted px-3 py-2"
                  : "mb-6"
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
      <form onSubmit={sendQuestion} className="flex items-center gap-2 border-t py-3">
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
        <Button disabled={sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </main>
  );
}
