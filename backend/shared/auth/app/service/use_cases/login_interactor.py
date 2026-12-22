from datetime import datetime
import os

from backend.shared.auth.app.service.dtos.login_dto import LoginDto, SessionDto, SessionUserDto
from backend.shared.auth.app.service.exceptions.auth_exception import AuthConfigError, AuthInputError, AuthUnauthorizedError
from backend.shared.auth.app.service.ports.input.login_use_case import LoginUseCase
from backend.shared.auth.app.service.ports.output.auth_gateway import AuthGateway
from backend.shared.auth.domain.constants.role_constants import AGENT_ROLE
from backend.shared.auth.domain.entities.auth_session_model import AuthSessionModel
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel

# 관리자 화면에 접속할 수 있는 계정입니다. 설정하지 않으면 아무도 관리자가 아닙니다.
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()


class LoginInteractor(LoginUseCase):
    def __init__(self, gateway: AuthGateway):
        self.gateway = gateway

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

        return self._to_session(self.gateway.sign_in_with_password(email, data.password))

    def google_authorize_url(self, code_verifier: str) -> str:
        self._require_config()
        return self.gateway.authorize_url(code_verifier)

    def exchange_oauth_code(self, code: str, code_verifier: str) -> SessionDto | None:
        """Supabase가 승인한 경우에만 세션 정보를 반환합니다."""
        self._require_config()
        if not code or not code_verifier:
            return None
        session = self.gateway.exchange_code(code, code_verifier)
        return self._to_session(session) if session else None

    def logout(self, access_token: str | None) -> None:
        if access_token and self.gateway.is_configured():
            self.gateway.sign_out(access_token)

    def change_password(self, access_token: str | None, password: str) -> SessionUserDto:
        """비밀번호를 바꾸고, 초기 비밀번호 변경 필요 표시를 지웁니다."""
        self._require_config()
        if not access_token:
            raise AuthUnauthorizedError("로그인이 필요합니다.")
        user = self.gateway.fetch_user(access_token)
        if user is None:
            raise AuthUnauthorizedError("로그인 세션이 유효하지 않습니다.")
        # 비밀번호만 바뀌고 표시가 남는 일이 없도록 관리자 키를 먼저 확인합니다.
        if user.must_change_password and not self.gateway.can_manage_users():
            raise AuthConfigError("Supabase 관리자 키 설정이 누락되었습니다.")

        self.gateway.update_password(access_token, password)
        if user.must_change_password:
            self.gateway.clear_password_change(user.id, user.role)
            user.must_change_password = False
        return self._to_session_user(user)

    def _to_session(self, session: AuthSessionModel) -> SessionDto:
        return SessionDto(
            access_token=session.access_token,
            expires_in=session.expires_in,
            user=self._to_session_user(session.user),
        )

    @staticmethod
    def _to_session_user(user: AuthUserModel) -> SessionUserDto:
        return SessionUserDto(
            email=user.email,
            is_admin=bool(ADMIN_EMAIL) and user.email.lower() == ADMIN_EMAIL,
            is_agent=user.role == AGENT_ROLE,
            must_change_password=user.must_change_password,
        )
