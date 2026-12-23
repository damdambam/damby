# 팀원이 직접 정하는 프로필입니다. Supabase user_metadata에 저장합니다.
NICKNAME_MAX_LENGTH = 12
TEAM_ROLE_MAX_LENGTH = 30


def clean_profile_text(value: object, max_length: int) -> str | None:
    """user_metadata는 사용자가 직접 바꿀 수 있어 글자만, 정해진 길이까지만 씁니다."""
    if not isinstance(value, str):
        return None
    return " ".join(value.split())[:max_length].strip() or None
