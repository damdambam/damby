from datetime import datetime
import os

from backend.shared.auth.app.service.dtos.login_dto import LoginDto, PasswordDto, ProfileDto, SessionDto, SessionUserDto
from backend.shared.auth.app.service.exceptions.auth_exception import (
    AuthConfigError,
    AuthError,
    AuthInputError,
    AuthUnauthorizedError,
)
from backend.shared.auth.app.service.ports.input.login_use_case import LoginUseCase
from backend.shared.auth.app.service.ports.output.auth_gateway import AuthGateway
from backend.shared.auth.app.service.ports.output.login_repository import LoginRepository
from backend.shared.auth.domain.constants.profile_constants import (
    NICKNAME_MAX_LENGTH,
    TEAM_ROLE_MAX_LENGTH,
    clean_profile_text,
)
from backend.shared.auth.domain.constants.role_constants import AGENT_ROLE
from backend.shared.auth.domain.entities.auth_session_model import AuthSessionModel
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel

# 관리자 화면에 접속할 수 있는 계정입니다. 설정하지 않으면 아무도 관리자가 아닙니다.
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()


class LoginInteractor(LoginUseCase):
    def __init__(self, gateway: AuthGateway, repository: LoginRepository):
        self.gateway = gateway
        self.repository = repository

    def _require_config(self) -> None:
        if not self.gateway.is_configured():
            raise AuthConfigError("Supabase 설정이 누락되었습니다.")

    def get_user(self, access_token: str | None) -> SessionUserDto:
        self._require_config()
        if not access_token:
            raise AuthUnauthorizedError("로그인이 필요합니다.")
        user = self.gateway.fetch_user(access_token)
        if user is None:
            raise AuthUnauthorizedError("로그인 세션이 유효하지 않습니다.")
        return self._to_session_user(user)

    def login(self, data: LoginDto) -> SessionDto:
        """Supabase가 승인한 경우에만 세션 정보를 반환합니다."""
        self._require_config()
        email = data.email.strip()
        if not email or not data.password:
            raise AuthInputError("이메일과 비밀번호를 입력해 주세요.")

        # 프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
        print(f"[LOGIN] email={email}, time={datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", flush=True)

        session = self.gateway.sign_in_with_password(email, data.password)
        self._record_login(session.user)
        return self._to_session(session)

    def google_authorize_url(self, code_verifier: str) -> str:
        self._require_config()
        return self.gateway.authorize_url(code_verifier)

    def exchange_oauth_code(self, code: str, code_verifier: str) -> SessionDto | None:
        """Supabase가 승인한 경우에만 세션 정보를 반환합니다."""
        self._require_config()
        if not code or not code_verifier:
            return None
        session = self.gateway.exchange_code(code, code_verifier)
        if session is None:
            return None
        self._record_login(session.user)
        return self._to_session(session)

    def logout(self, access_token: str | None) -> None:
        if access_token and self.gateway.is_configured():
            self.gateway.sign_out(access_token)

    def change_password(self, access_token: str | None, data: PasswordDto) -> SessionUserDto:
        """비밀번호와 입력한 프로필을 저장하고, 초기 비밀번호 변경 필요 표시를 지웁니다."""
        self._require_config()
        if not access_token:
            raise AuthUnauthorizedError("로그인이 필요합니다.")
        user = self.gateway.fetch_user(access_token)
        if user is None:
            raise AuthUnauthorizedError("로그인 세션이 유효하지 않습니다.")
        # 비밀번호만 바뀌고 표시가 남는 일이 없도록 관리자 키를 먼저 확인합니다.
        if user.must_change_password and not self.gateway.can_manage_users():
            raise AuthConfigError("Supabase 관리자 키 설정이 누락되었습니다.")

        profile = self._clean_profile(data)
        first_entry = user.must_change_password
        self.gateway.update_password(access_token, data.password, {key: text for key, text in profile.items() if text})
        if user.must_change_password:
            self.gateway.clear_password_change(user.id, user.role)
            user.must_change_password = False
        user.nickname = profile["nickname"] or user.nickname
        user.team_role = profile["team_role"] or user.team_role
        if first_entry:
            self._record_login(user)
        return self._to_session_user(user)

    def update_profile(self, access_token: str | None, data: ProfileDto) -> SessionUserDto:
        """로그인한 사용자 자신의 닉네임과 맡은 역할을 저장합니다."""
        user = self.get_user(access_token)
        if user.is_agent and not self.repository.is_configured():
            raise AuthConfigError("Supabase 관리자 키 설정이 누락되었습니다.")
        if user.must_change_password:
            raise AuthInputError("초기 비밀번호를 먼저 바꿔 주세요.")
        profile = self._clean_profile(data)
        if not profile["nickname"]:
            raise AuthInputError("닉네임을 입력해 주세요.")
        updated = self.gateway.update_profile(access_token, profile)
        if updated.role == AGENT_ROLE:
            self.repository.save_profile(updated.email, self._display_name(updated), updated.team_role)
        return self._to_session_user(updated)

    def _record_login(self, user: AuthUserModel) -> None:
        """초기 비밀번호까지 바꾼 팀원의 로그인을 DB에 남깁니다. 실패해도 로그인은 막지 않습니다."""
        if user.role != AGENT_ROLE or user.must_change_password:
            return
        if not self.repository.is_configured():
            print("[USER_DB] Supabase 관리자 키가 없어 로그인 기록을 저장하지 않았습니다.", flush=True)
            return
        try:
            self.repository.record_login(user.email, self._display_name(user), user.team_role)
        except AuthError as exc:
            print(f"[USER_DB] {exc}", flush=True)

    @staticmethod
    def _display_name(user: AuthUserModel) -> str:
        return user.nickname or user.email.split("@")[0]

    @staticmethod
    def _clean_profile(data: PasswordDto | ProfileDto) -> dict[str, str | None]:
        return {
            "nickname": clean_profile_text(data.nickname, NICKNAME_MAX_LENGTH),
            "team_role": clean_profile_text(data.team_role, TEAM_ROLE_MAX_LENGTH),
        }

    def _to_session(self, session: AuthSessionModel) -> SessionDto:
        return SessionDto(
            access_token=session.access_token,
            expires_in=session.expires_in,
            user=self._to_session_user(session.user),
        )

    @staticmethod
    def _to_session_user(user: AuthUserModel) -> SessionUserDto:
        return SessionUserDto(
            id=user.id,
            email=user.email,
            is_admin=bool(ADMIN_EMAIL) and user.email.lower() == ADMIN_EMAIL,
            is_agent=user.role == AGENT_ROLE,
            must_change_password=user.must_change_password,
            nickname=user.nickname,
            team_role=user.team_role,
        )
