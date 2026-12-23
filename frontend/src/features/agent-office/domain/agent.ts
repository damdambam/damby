export type AgentStatus = "online" | "busy" | "offline";

export type Tile = { col: number; row: number };

export type OfficeEntity = {
  id: string; // 영문 소문자-하이픈
  kind: "agent" | "member" | "object"; // member는 페르소나 사무실의 팀원
  label: string; // 이름표 글자
  zoneId: string;
  tile?: Tile; // 비우면 구역의 빈 slot에 자동 배치
  sprite?: string; // 비우면 id로 정한 임시 캐릭터. /office/agents/{id}.png, 32x48 투명 PNG, 2프레임 가로 시트(64x48)
  status?: AgentStatus; // agent만
  description?: string; // 툴팁용 한 줄 소개
  href?: string; // 있으면 이름표에 ↗ 표시, 누르면 이동
};

export type PlacedEntity = OfficeEntity & { tile: Tile };

export const STATUS_LABELS: Record<AgentStatus, string> = {
  online: "온라인",
  busy: "작업 중",
  offline: "오프라인",
};

export function getAriaLabel({ kind, label, status = "offline" }: OfficeEntity): string {
  if (kind === "member") return `${label} 팀원`;
  return kind === "agent" ? `${label} 에이전트, 상태 ${STATUS_LABELS[status]}` : label;
}
