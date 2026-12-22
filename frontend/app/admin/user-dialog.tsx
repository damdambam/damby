"use client";

import { useState } from "react";
import { CircleUserRound, Send } from "@/components/pixel-icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toastManager } from "@/components/ui/toast";
import { api } from "@/lib/api";

// 백엔드 UserRequest, UserResponse 요청·응답 구조
interface UserRequest {
  email: string;
  password: string;
}

interface UserResponse {
  email: string;
}

const EMPTY_USER: UserRequest = { email: "", password: "" };

type SendStatus = { state: "sending" | "error"; message: string };

export function UserDialog() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<UserRequest>(EMPTY_USER);
  const [status, setStatus] = useState<SendStatus | null>(null);

  function closeDialog() {
    setOpen(false);
    setUser(EMPTY_USER);
    setStatus(null);
  }

  async function createUser(request: UserRequest) {
    setStatus({ state: "sending", message: "전송 중…" });
    try {
      const created = await api<UserResponse>("/admin/users", request);
      // 성공하면 입력값을 비우고 팝업을 닫은 뒤 토스트로 알립니다.
      closeDialog();
      toastManager.add({
        title: "사용자를 만들고 비밀번호를 보냈습니다.",
        description: created.email,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "사용자를 만들지 못했습니다.";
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
        title="User"
        aria-label="사용자 추가"
        className="pixel-btn flex size-10 items-center justify-center tint-lavender"
      >
        <CircleUserRound className="size-4" />
      </DialogTrigger>
      <DialogContent className="tint-lavender">
        <DialogTitle>사용자 추가</DialogTitle>
        <DialogDescription>
          입력한 이메일로 비밀번호를 보냅니다. 이 계정은 Agent Office만 사용할 수 있습니다.
        </DialogDescription>
        <form
          className="mt-5 grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void createUser(user);
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor="user-email">이메일</Label>
            <Input
              id="user-email"
              type="email"
              required
              autoComplete="off"
              placeholder="name@example.com"
              value={user.email}
              onChange={(event) => setUser({ ...user, email: event.target.value })}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="user-password">비밀번호 (숫자 10자리)</Label>
            <Input
              id="user-password"
              type="password"
              required
              inputMode="numeric"
              autoComplete="new-password"
              pattern="\d{10}"
              maxLength={10}
              title="숫자 10자리를 입력해 주세요."
              value={user.password}
              // 숫자가 아닌 문자는 입력되지 않게 걸러냅니다.
              onChange={(event) => setUser({ ...user, password: event.target.value.replace(/\D/g, "") })}
            />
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
