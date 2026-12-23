import { AgentSprite } from "@/src/features/agent-office/components/AgentSprite";
import { NameTag } from "@/src/shared/ui/pixel/NameTag";

type MemberPreviewProps = { id: string; nickname: string; teamRole: string };

// 사무실에 설 캐릭터를 미리 보여 줍니다. 모습은 계정 id로 정해져 사무실과 같습니다.
export function MemberPreview({ id, nickname, teamRole }: MemberPreviewProps) {
  return (
    <div className="pixel-sand flex flex-col items-center gap-2 border-2 border-ink px-4 py-5 [--s:2]">
      <AgentSprite entity={{ id, label: nickname }} />
      <NameTag label={nickname || "닉네임"} />
      <p className="min-h-5 text-center text-sm break-words text-muted-foreground">{teamRole}</p>
    </div>
  );
}
