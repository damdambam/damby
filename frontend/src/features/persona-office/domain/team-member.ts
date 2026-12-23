import type { OfficeEntity } from "@/src/features/agent-office/domain/agent";
import type { OfficeZone } from "@/src/features/agent-office/domain/zone";

// 백엔드 TeamMemberResponse 응답 구조
export type TeamMember = { id: string; name: string; team_role: string | null };

// 들어온 순서대로 방을 돌아가며 한 명씩 배치합니다. 캐릭터 모습은 id로 정해져 바뀌지 않습니다.
export function toOfficeEntities(members: TeamMember[], zones: OfficeZone[]): OfficeEntity[] {
  return members.map(({ id, name, team_role }, index) => ({
    id,
    kind: "member",
    label: name,
    zoneId: zones[index % zones.length].id,
    description: team_role ?? "페르소나 사무실 팀원입니다.",
  }));
}
