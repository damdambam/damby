import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MemberPreview } from "./MemberPreview";

// 백엔드 profile_constants.py와 같은 길이입니다.
const MAX_NICKNAME_LENGTH = 12;
const MAX_TEAM_ROLE_LENGTH = 30;

type ProfileFieldsProps = {
  id: string;
  nickname: string;
  teamRole: string;
  onNicknameChange: (nickname: string) => void;
  onTeamRoleChange: (teamRole: string) => void;
};

// 캐릭터 미리보기와 닉네임·Role 입력칸. 첫 비밀번호 변경 화면과 내 프로필 수정 화면에서 함께 씁니다.
export function ProfileFields({ id, nickname, teamRole, onNicknameChange, onTeamRoleChange }: ProfileFieldsProps) {
  return (
    <>
      <MemberPreview id={id} nickname={nickname.trim()} teamRole={teamRole.trim()} />
      <div className="grid gap-1.5">
        <Label htmlFor="nickname">닉네임 ({MAX_NICKNAME_LENGTH}자까지)</Label>
        <Input
          id="nickname"
          required
          maxLength={MAX_NICKNAME_LENGTH}
          autoComplete="nickname"
          placeholder="사무실에서 보일 이름"
          value={nickname}
          onChange={(event) => onNicknameChange(event.target.value)}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="team-role">Role (선택, {MAX_TEAM_ROLE_LENGTH}자까지)</Label>
        <Input
          id="team-role"
          maxLength={MAX_TEAM_ROLE_LENGTH}
          autoComplete="organization-title"
          placeholder="예: 프론트엔드 개발자"
          value={teamRole}
          onChange={(event) => onTeamRoleChange(event.target.value)}
        />
      </div>
    </>
  );
}
