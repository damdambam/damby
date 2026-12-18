"use client";

import { useRef, useState } from "react";
import { ImagePlus, Mail, Paperclip, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toastManager } from "@/components/ui/toast";
import { api } from "@/lib/api";

// 백엔드 EmailRequest(폼 필드) + files(첨부), EmailResponse 요청·응답 구조
interface EmailRequest {
  to: string;
  subject: string;
  message: string;
}

interface EmailResponse {
  id: string;
}

const EMPTY_EMAIL: EmailRequest = { to: "", subject: "", message: "" };
// 백엔드 제한(10개, 합계 25MB)을 화면에서도 먼저 안내합니다.
const MAX_ATTACHMENTS = 10;
const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

type SendStatus = { state: "sending" | "error"; message: string };

export function EmailDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState<EmailRequest>(EMPTY_EMAIL);
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<SendStatus | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function addFiles(selected: FileList | null) {
    if (!selected) return;
    const next = [...files, ...Array.from(selected)];
    const total = next.reduce((sum, file) => sum + file.size, 0);
    if (next.length > MAX_ATTACHMENTS) {
      setStatus({ state: "error", message: `첨부 파일은 ${MAX_ATTACHMENTS}개까지 보낼 수 있습니다.` });
    } else if (total > MAX_ATTACHMENT_BYTES) {
      setStatus({ state: "error", message: "첨부 파일은 모두 합쳐 25MB까지 보낼 수 있습니다." });
    } else {
      setFiles(next);
      setStatus(null);
    }
  }

  function closeDialog() {
    setOpen(false);
    setEmail(EMPTY_EMAIL);
    setFiles([]);
    setStatus(null);
  }

  async function sendEmail(request: EmailRequest, attachments: File[]) {
    setStatus({ state: "sending", message: "전송 중…" });
    const form = new FormData();
    const fields: EmailRequest = { to: request.to, subject: request.subject, message: request.message };
    Object.entries(fields).forEach(([key, value]) => form.append(key, value));
    attachments.forEach((file) => form.append("files", file));
    try {
      await api<EmailResponse>("/admin/email", form);
      // 전송에 성공하면 입력값을 비우고 팝업을 닫은 뒤 토스트로 알립니다.
      closeDialog();
      toastManager.add({
        title: "이메일을 보냈습니다.",
        description: attachments.length > 0
          ? `${request.to} · 첨부 ${attachments.length}개`
          : request.to,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "이메일을 전송하지 못했습니다.";
      setStatus({ state: "error", message });
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setStatus(null);
      }}
    >
      <DialogTrigger
        title="Email"
        aria-label="이메일 보내기"
        className="glass-button flex size-10 items-center justify-center rounded-full border [--tint:var(--color-sky)]"
      >
        <Mail className="size-4" />
      </DialogTrigger>
      <DialogContent className="[--tint:var(--color-sky)]">
        <DialogTitle>이메일 보내기</DialogTitle>
        <DialogDescription>Resend로 이메일을 전송합니다.</DialogDescription>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void sendEmail(email, files);
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="email-to">받는 사람</Label>
            <Input
              id="email-to"
              type="email"
              required
              autoComplete="email"
              placeholder="name@example.com"
              value={email.to}
              onChange={(event) => setEmail({ ...email, to: event.target.value })}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email-subject">제목</Label>
            <Input
              id="email-subject"
              required
              maxLength={200}
              value={email.subject}
              onChange={(event) => setEmail({ ...email, subject: event.target.value })}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email-message">내용</Label>
            <textarea
              id="email-message"
              required
              maxLength={10000}
              rows={6}
              value={email.message}
              onChange={(event) => setEmail({ ...email, message: event.target.value })}
              className="glass-field w-full resize-y rounded-2xl border px-4 py-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
          <div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => imageInput.current?.click()}>
                <ImagePlus aria-hidden="true" />
                이미지 첨부
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
                <Paperclip aria-hidden="true" />
                파일 첨부
              </Button>
            </div>
            {/* 선택 후 값을 비워 같은 파일도 다시 고를 수 있게 합니다. */}
            <input
              ref={imageInput}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                addFiles(event.target.files);
                event.target.value = "";
              }}
            />
            {files.length > 0 && (
              <ul aria-label="첨부 파일" className="mt-3 grid gap-1.5">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${file.lastModified}-${index}`}
                    className="flex items-center gap-2 rounded-xl border bg-white/40 px-3 py-1.5 text-xs"
                  >
                    {file.type.startsWith("image/")
                      ? <ImagePlus aria-hidden="true" className="size-3.5 shrink-0" />
                      : <Paperclip aria-hidden="true" className="size-3.5 shrink-0" />}
                    <span className="min-w-0 flex-1 truncate">{file.name}</span>
                    <span className="tabular-nums text-muted-foreground">{formatSize(file.size)}</span>
                    <button
                      type="button"
                      aria-label={`${file.name} 첨부 취소`}
                      onClick={() => setFiles(files.filter((_, i) => i !== index))}
                      className="flex size-5 items-center justify-center rounded-full hover:bg-white/70"
                    >
                      <X className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {status && status.state !== "sending" && (
            <p
              role={status.state === "error" ? "alert" : "status"}
              className={status.state === "error" ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
            >
              {status.message}
            </p>
          )}
          <Button type="submit" disabled={status?.state === "sending"} className="font-semibold">
            <Send aria-hidden="true" />
            전송
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
