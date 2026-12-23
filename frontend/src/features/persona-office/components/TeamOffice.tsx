"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { OfficeMap } from "@/src/features/agent-office/components/OfficeMap";
import type { OfficeAssets } from "@/src/features/agent-office/lib/office-assets";
import { PERSONA_ZONES } from "../data/zones";
import { toOfficeEntities, type TeamMember } from "../domain/team-member";

// 다른 팀원의 로그인·로그아웃을 이 간격으로 확인합니다.
const REFRESH_MS = 10_000;
const NO_MEMBERS: TeamMember[] = [];

export function TeamOffice({ assets }: { assets: OfficeAssets }) {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const entities = useMemo(() => toOfficeEntities(members ?? NO_MEMBERS, PERSONA_ZONES), [members]);

  useEffect(() => {
    let active = true;

    async function loadMembers() {
      // 다른 탭을 보고 있을 때는 확인하지 않습니다.
      if (document.hidden) return;
      try {
        const loaded = await api<TeamMember[]>("/team/members");
        if (!active) return;
        setMembers(loaded);
        setError(null);
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "팀원 목록을 불러오지 못했습니다.");
      }
    }

    void loadMembers();
    const timer = window.setInterval(() => void loadMembers(), REFRESH_MS);
    document.addEventListener("visibilitychange", loadMembers);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", loadMembers);
    };
  }, []);

  let summary = error ? "팀원을 불러오지 못했습니다." : "팀원을 불러오는 중입니다.";
  if (members) summary = members.length > 0 ? `접속 중인 팀원 ${members.length}명` : "지금 접속 중인 팀원이 없습니다.";
  return (
    <>
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      <OfficeMap title="페르소나 사무실" summary={summary} entities={entities} zones={PERSONA_ZONES} assets={assets} />
    </>
  );
}
