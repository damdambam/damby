"use client";

import { useState, type FormEvent } from "react";
import { AppHeader } from "@/components/app-header";
import { AuthGate } from "@/components/auth-gate";
import { GlassFolder } from "@/components/glass-folder";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { ProfileFields } from "@/src/features/persona-office/components/ProfileFields";
import { useAuthStore, type SessionUser } from "@/store/auth-store";

export default function ProfilePage() {
  return (
    <AuthGate>
      <ProfileContent />
    </AuthGate>
  );
}

function ProfileContent() {
  const userId = useAuthStore((state) => state.userId);
  const savedNickname = useAuthStore((state) => state.nickname);
  const savedTeamRole = useAuthStore((state) => state.teamRole);
  const setUser = useAuthStore((state) => state.setUser);
  const [nickname, setNickname] = useState(savedNickname ?? "");
  const [teamRole, setTeamRole] = useState(savedTeamRole ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const user = await api<SessionUser>("/me/profile", { nickname, team_role: teamRole });
      setUser(user);
      setNickname(user.nickname ?? "");
      setTeamRole(user.team_role ?? "");
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "프로필을 저장하지 못했습니다.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <AppHeader />

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10">
        <GlassFolder tab="PROFILE" className="w-full max-w-md">
          <h1 className="text-2xl font-medium tracking-tight">내 프로필 수정</h1>
          <p className="mt-2 text-sm text-muted-foreground">페르소나 사무실에서 팀원에게 보이는 닉네임과 Role입니다.</p>
          <form className="mt-6 grid gap-4" onSubmit={saveProfile}>
            {userId && (
              <ProfileFields
                id={userId}
                nickname={nickname}
                teamRole={teamRole}
                onNicknameChange={setNickname}
                onTeamRoleChange={setTeamRole}
              />
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {saved && (
              <p role="status" className="text-sm text-muted-foreground">
                프로필을 저장했습니다.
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
