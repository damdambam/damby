"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { GlassFolder } from "@/components/glass-folder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { ProfileFields } from "@/src/features/persona-office/components/ProfileFields";
import { useAuthStore, type SessionUser } from "@/store/auth-store";

// 백엔드 PasswordRequest와 같은 규칙입니다.
const MIN_PASSWORD_LENGTH = 10;

export default function PasswordPage() {
  return (
    <AuthGate passwordPage>
      <PasswordContent />
    </AuthGate>
  );
}

function PasswordContent() {
  const router = useRouter();
  const mustChangePassword = useAuthStore((state) => state.mustChangePassword);
  const userId = useAuthStore((state) => state.userId);
  const isAgent = useAuthStore((state) => state.isAgent);
  // 메일로 초대받은 팀원이 처음 들어왔을 때만 캐릭터와 프로필을 함께 정합니다.
  const showProfile = isAgent && mustChangePassword;
  const setUser = useAuthStore((state) => state.setUser);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [nickname, setNickname] = useState("");
  const [teamRole, setTeamRole] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setError("새 비밀번호와 비밀번호 확인이 다릅니다.");
      return;
    }
    if (showProfile && !nickname.trim()) {
      setError("닉네임을 입력해 주세요.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const user = await api<SessionUser>("/me/password", {
        password,
        ...(showProfile && { nickname, team_role: teamRole }),
      });
      setUser(user);
      router.replace(user.is_admin || user.is_agent ? "/admin" : "/chat");
    } catch (err) {
      setError(err instanceof Error ? err.message : "비밀번호를 바꾸지 못했습니다.");
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <GlassFolder tab="PASSWORD" className="w-full max-w-md">
          <h1 className="text-2xl font-medium tracking-tight">{showProfile ? "환영합니다!" : "비밀번호 변경"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {showProfile
              ? "페르소나 사무실에서 쓸 캐릭터가 만들어졌습니다. 닉네임과 Role, 새 비밀번호를 정해 주세요."
              : mustChangePassword
              ? "초기 비밀번호로 로그인했습니다. 새 비밀번호를 저장해야 계속 사용할 수 있습니다."
              : "새 비밀번호를 저장하면 이전 비밀번호로는 로그인할 수 없습니다."}
          </p>
          <form className="mt-6 grid gap-4" onSubmit={savePassword}>
            {showProfile && userId && (
              <ProfileFields
                id={userId}
                nickname={nickname}
                teamRole={teamRole}
                onNicknameChange={setNickname}
                onTeamRoleChange={setTeamRole}
              />
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="new-password">새 비밀번호 ({MIN_PASSWORD_LENGTH}자 이상)</Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="confirm-password">비밀번호 확인</Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                maxLength={72}
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={saving} className="font-semibold">
              {saving ? "저장 중…" : "저장"}
            </Button>
          </form>
        </GlassFolder>
      </div>
    </div>
  );
}
