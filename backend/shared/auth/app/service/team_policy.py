import os
import time

from backend.shared.auth.domain.constants.role_constants import AGENT_ROLE
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel

# 관리자 화면에 접속할 수 있는 계정입니다. 설정하지 않으면 아무도 관리자가 아닙니다.
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()


def is_admin(user: AuthUserModel) -> bool:
    return bool(ADMIN_EMAIL) and user.email.lower() == ADMIN_EMAIL


def is_team_account(user: AuthUserModel) -> bool:
    return is_admin(user) or user.role == AGENT_ROLE


def is_joined_member(user: AuthUserModel) -> bool:
    """관리자와, 메일로 초대받아 초기 비밀번호까지 바꾼 사용자가 팀원입니다."""
    return is_team_account(user) and not user.must_change_password


def is_online(user: AuthUserModel) -> bool:
    """로그인한 뒤 로그아웃하지 않았고, 로그인 세션도 아직 유효합니다."""
    return user.online_until is not None and user.online_until > time.time()
