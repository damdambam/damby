"use client"

import { useState } from "react"
import type { FormEvent } from "react"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { SessionUser } from "@/store/auth-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage"

type LoginFormProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  onLogin: (user: SessionUser) => void
  initialError?: string
}

export function LoginForm({
  className,
  onLogin,
  initialError = "",
  ...props
}: LoginFormProps) {
  const [error, setError] = useState(initialError)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const fields = new FormData(event.currentTarget)
    const email = String(fields.get("email") ?? "").trim()
    const password = String(fields.get("password") ?? "")

    if (!email || !password) {
      setError("이메일과 비밀번호를 입력해 주세요.")
      return
    }

    setError("")
    setPending(true)

    try {
      const user = await api<SessionUser>("/login", { email, password })
      onLogin(user)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "로그인에 실패했습니다."
      )
    } finally {
      setPending(false)
    }
  }

  function handleUnsupportedMethod(event: React.MouseEvent) {
    event.preventDefault()
    setError("이메일과 비밀번호로 로그인해 주세요.")
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-balance text-muted-foreground">
                  Personal Assistant 계정으로 로그인하세요.
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="m@example.com"
                  disabled={pending}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="#"
                    onClick={handleUnsupportedMethod}
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  disabled={pending}
                  required
                />
              </Field>
              {error && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {error}
                </p>
              )}
              <Field>
                <Button type="submit" disabled={pending}>
                  {pending ? "인증 중..." : "로그인"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
          <div className="hidden md:block">
            <PixelScene id="glass-rings" className="h-full" />
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}
