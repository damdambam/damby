"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { OfficeMap } from "@/src/features/agent-office/components/OfficeMap";
import type { OfficeAssets } from "@/src/features/agent-office/lib/office-assets";
import { PERSONA_ZONES } from "../data/zones";
import { toOfficeEntities, type TeamMember } from "../domain/team-member";

const NO_MEMBERS: TeamMember[] = [];

export function TeamOffice({ assets }: { assets: OfficeAssets }) {
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const entities = useMemo(() => toOfficeEntities(members ?? NO_MEMBERS, PERSONA_ZONES), [members]);

  useEffect(() => {
    let active = true;
    api<TeamMember[]>("/team/members")
      .then((loaded) => {
        if (active) setMembers(loaded);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "팀원 목록을 불러오지 못했습니다.");
      });
    return () => {
      active = false;
    };
  }, []);

  let summary = error ? "팀원을 불러오지 못했습니다." : "팀원을 불러오는 중입니다.";
  if (members) summary = members.length > 0 ? `팀원 ${members.length}명` : "아직 들어온 팀원이 없습니다.";
  return (
    <>
      {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
      <OfficeMap title="페르소나 사무실" summary={summary} entities={entities} zones={PERSONA_ZONES} assets={assets} />
    </>
  );
}
