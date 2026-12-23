from datetime import datetime
import time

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
from backend.shared.auth.app.service.team_policy import is_admin, is_joined_member, is_team_account
from backend.shared.auth.domain.constants.profile_constants import (
    NICKNAME_MAX_LENGTH,
    TEAM_ROLE_MAX_LENGTH,
    clean_profile_text,
)
from backend.shared.auth.domain.constants.role_constants import AGENT_ROLE
from backend.shared.auth.domain.entities.auth_session_model import AuthSessionModel
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel

NOT_INVITED_MESSAGE = "초대받은 팀원만 로그인할 수 있습니다."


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
        if not is_team_account(user):
            raise AuthUnauthorizedError(NOT_INVITED_MESSAGE)
        return self._to_session_user(user)

    def login(self, data: LoginDto) -> SessionDto:
        """Supabase가 승인했고, 관리자이거나 초대받은 계정일 때만 세션 정보를 반환합니다."""
        self._require_config()
        email = data.email.strip()
        if not email or not data.password:
            raise AuthInputError("이메일과 비밀번호를 입력해 주세요.")

        # 프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
        print(f"[LOGIN] email={email}, time={datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", flush=True)

        session = self.gateway.sign_in_with_password(email, data.password)
        if not is_team_account(session.user):
            self.gateway.sign_out(session.access_token)
            raise AuthUnauthorizedError(NOT_INVITED_MESSAGE)
        self._record_login(session.user)
        self._save_online_until(session.user, int(time.time()) + session.expires_in)
        return self._to_session(session)

    def google_authorize_url(self, code_verifier: str) -> str:
        self._require_config()
        return self.gateway.authorize_url(code_verifier)

    def exchange_oauth_code(self, code: str, code_verifier: str) -> SessionDto | None:
        """Supabase가 승인했고, 관리자이거나 초대받은 계정일 때만 세션 정보를 반환합니다."""
        self._require_config()
        if not code or not code_verifier:
            return None
        session = self.gateway.exchange_code(code, code_verifier)
        if session is None:
            return None
        if not is_team_account(session.user):
            self.gateway.sign_out(session.access_token)
            return None
        self._record_login(session.user)
        self._save_online_until(session.user, int(time.time()) + session.expires_in)
        return self._to_session(session)

    def logout(self, access_token: str | None) -> None:
        if not access_token or not self.gateway.is_configured():
            return
        try:
            user = self.gateway.fetch_user(access_token)
        except AuthError:
            user = None
        if user:
            self._save_online_until(user, None)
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
            self._record_login(user, first_entry=True)
        return self._to_session_user(user)

    def update_profile(self, access_token: str | None, data: ProfileDto) -> SessionUserDto:
        """로그인한 사용자 자신의 닉네임과 맡은 역할을 저장합니다."""
        user = self.get_user(access_token)
        if (user.is_admin or user.is_agent) and not self.repository.is_configured():
            raise AuthConfigError("Supabase 관리자 키 설정이 누락되었습니다.")
        if user.must_change_password:
            raise AuthInputError("초기 비밀번호를 먼저 바꿔 주세요.")
        profile = self._clean_profile(data)
        if not profile["nickname"]:
            raise AuthInputError("닉네임을 입력해 주세요.")
        updated = self.gateway.update_profile(access_token, profile)
        if is_joined_member(updated):
            self.repository.save_profile(updated.email, self._display_name(updated), updated.team_role)
        return self._to_session_user(updated)

    def _record_login(self, user: AuthUserModel, first_entry: bool = False) -> None:
        """팀원의 로그인을 DB에 남깁니다. 실패해도 로그인은 막지 않습니다."""
        if not is_joined_member(user):
            return
        if not self.repository.is_configured():
            print("[USER_DB] Supabase 관리자 키가 없어 로그인 기록을 저장하지 않았습니다.", flush=True)
            return
        try:
            self.repository.record_login(user.email, self._display_name(user), user.team_role)
            if first_entry:
                self.repository.save_profile(user.email, self._display_name(user), user.team_role)
        except AuthError as exc:
            print(f"[USER_DB] {exc}", flush=True)

    def _save_online_until(self, user: AuthUserModel, online_until: int | None) -> None:
        """페르소나 사무실에 보일 접속 상태를 저장합니다. 실패해도 로그인·로그아웃은 막지 않습니다."""
        if not is_team_account(user) or not self.gateway.can_manage_users():
            return
        try:
            self.gateway.save_online_until(user.id, online_until)
        except AuthError as exc:
            print(f"[ONLINE] {exc}", flush=True)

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
            is_admin=is_admin(user),
            is_agent=user.role == AGENT_ROLE,
            must_change_password=user.must_change_password,
            nickname=user.nickname,
            team_role=user.team_role,
        )
