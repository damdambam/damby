from dataclasses import dataclass


@dataclass
class AuthUserModel:
    """인증 서버가 확인한 사용자."""

    email: str
    # Supabase app_metadata.role 값입니다. 사용자가 직접 바꿀 수 없는 영역입니다.
    role: str | None = None
    id: str = ""
    # 관리자가 만든 계정은 초기 비밀번호를 바꿀 때까지 true입니다(app_metadata).
    must_change_password: bool = False
    # 팀원이 직접 정한 닉네임과 맡은 역할입니다(user_metadata). 권한을 정하는 role과는 다릅니다.
    nickname: str | None = None
    team_role: str | None = None
    # 로그인 세션이 끝나는 시각(epoch 초)입니다. 로그아웃하면 비웁니다(app_metadata).
    online_until: int | None = None
