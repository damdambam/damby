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
    <div className="flex min-h-dvh flex-col bg-[#F6F2EA] text-[#2B2623]">
      <AppHeader className="gap-2">
        <h1 className="text-xl font-bold">Ask Damby</h1>
      </AppHeader>

      <main className="mx-auto flex w-full max-w-[780px] flex-1 flex-col px-4 pb-8 pt-2">
        <div className="pl-6">
          <span className="inline-block rounded-t-xl border border-b-0 border-[#C9BFA9] bg-[#EFE9DD] px-5 py-2 text-xs font-bold tracking-wider text-[#2B2623]">
            PERSONAL ASSISTANT · CHAT
          </span>
        </div>

        <div className="flex min-h-[520px] flex-1 flex-col rounded-2xl border border-[#C9BFA9] bg-[#EFE9DD] p-4 shadow-md">
          <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#D8CFC0] bg-[#FBF9F5] p-4">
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
                        ? "mt-6 mb-3 ml-auto w-fit max-w-[80%] rounded-xl bg-[#E8DCD0] px-3 py-2 text-[#2B2623]"
                        : "mb-6 text-[#2B2623]"
                    )}
                  >
                    {!mine && <strong>{message.role}</strong>}
                    <div>{message.text}</div>
                  </article>
                );
              })}
              {sending && (
                <p className="text-sm text-[#6B5E52]">Damby가 답변을 준비하고 있습니다.</p>
              )}
            </section>
            <form onSubmit={sendQuestion} className="flex items-center gap-2 border-t border-[#E5DEC9] pt-3">
              <Label htmlFor="question" className="shrink-0 text-[#2B2623]">
                질문
              </Label>
              <Input
                id="question"
                placeholder="질문을 입력하세요"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                required
                className="min-w-0 flex-1 border-[#C9BFA9] bg-white text-[#2B2623] placeholder:text-[#9A8E80]"
              />
              <Button
                disabled={sending}
                type="submit"
                className="bg-[#2B2623] text-[#FBF9F5] hover:bg-[#4A413B]"
              >
                {sending ? "응답 대기 중" : "보내기"}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
