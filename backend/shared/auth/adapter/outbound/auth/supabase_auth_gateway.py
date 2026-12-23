import base64
import hashlib
import os
from urllib.parse import urlencode

import httpx

from backend.shared.auth.app.service.exceptions.auth_exception import (
    AuthConnectionError,
    AuthInputError,
    AuthUnauthorizedError,
)
from backend.shared.auth.app.service.ports.output.auth_gateway import AuthGateway
from backend.shared.auth.domain.constants.profile_constants import (
    NICKNAME_MAX_LENGTH,
    TEAM_ROLE_MAX_LENGTH,
    clean_profile_text,
)
from backend.shared.auth.domain.entities.auth_session_model import AuthSessionModel
from backend.shared.auth.domain.entities.auth_user_model import AuthUserModel

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
# 계정 상태(app_metadata)를 바꿀 때만 쓰는 관리자 키입니다. 백엔드에만 둡니다.
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
# Google 로그인 후 돌아올 주소입니다. 배포 환경에서는 환경변수로 설정합니다.
BACKEND_URL = os.getenv("BACKEND_URL", "http://127.0.0.1:8080").rstrip("/")

CONNECTION_ERROR_MESSAGE = "Supabase 인증 서버에 연결할 수 없습니다."
REJECTED_MESSAGE = "Supabase 인증 승인을 받지 못했습니다."
AUTH_ERROR_MESSAGES = {
    "invalid_credentials": "이메일 또는 비밀번호가 올바르지 않습니다.",
    "email_not_confirmed": "이메일 인증이 완료되지 않았습니다.",
    "user_banned": "접근이 제한된 계정입니다.",
    "over_request_rate_limit": "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.",
}
PASSWORD_ERROR_MESSAGES = {
    "same_password": "지금 비밀번호와 다른 비밀번호를 입력해 주세요.",
    "weak_password": "Supabase 비밀번호 정책을 만족하지 않습니다. 더 복잡한 비밀번호를 입력해 주세요.",
    "reauthentication_needed": "보안을 위해 다시 로그인한 뒤 비밀번호를 바꿔 주세요.",
}


class SupabaseAuthGateway(AuthGateway):
    def is_configured(self) -> bool:
        return bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)

    def _headers(self, access_token: str | None = None) -> dict[str, str]:
        headers = {"apikey": SUPABASE_PUBLISHABLE_KEY}
        if access_token:
            headers["Authorization"] = f"Bearer {access_token}"
        return headers

    def fetch_user(self, access_token: str) -> AuthUserModel | None:
        try:
            res = httpx.get(
                f"{SUPABASE_URL}/auth/v1/user",
                headers=self._headers(access_token),
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(CONNECTION_ERROR_MESSAGE) from exc

        if res.status_code != 200:
            return None
        user = res.json()
        if not isinstance(user, dict) or not user.get("id"):
            return None
        return self._to_user(user)

    def sign_in_with_password(self, email: str, password: str) -> AuthSessionModel:
        try:
            res = httpx.post(
                f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
                headers=self._headers(),
                json={"email": email, "password": password},
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(CONNECTION_ERROR_MESSAGE) from exc

        if res.status_code != 200:
            err = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
            error_code = err.get("error_code", "")
            detail = AUTH_ERROR_MESSAGES.get(
                error_code,
                err.get("msg") or err.get("error_description") or REJECTED_MESSAGE,
            )
            raise AuthUnauthorizedError(detail)

        session = self._to_session(res.json())
        if session is None:
            raise AuthUnauthorizedError(REJECTED_MESSAGE)
        return session

    def authorize_url(self, code_verifier: str) -> str:
        digest = hashlib.sha256(code_verifier.encode()).digest()
        query = urlencode(
            {
                "provider": "google",
                "redirect_to": f"{BACKEND_URL}/auth/callback",
                "code_challenge": base64.urlsafe_b64encode(digest).rstrip(b"=").decode(),
                "code_challenge_method": "s256",
            }
        )
        return f"{SUPABASE_URL}/auth/v1/authorize?{query}"

    def exchange_code(self, code: str, code_verifier: str) -> AuthSessionModel | None:
        try:
            res = httpx.post(
                f"{SUPABASE_URL}/auth/v1/token?grant_type=pkce",
                headers=self._headers(),
                json={"auth_code": code, "code_verifier": code_verifier},
                timeout=10.0,
            )
        except httpx.HTTPError:
            return None
        if res.status_code != 200:
            return None
        return self._to_session(res.json())

    def sign_out(self, access_token: str) -> None:
        try:
            httpx.post(
                f"{SUPABASE_URL}/auth/v1/logout",
                headers=self._headers(access_token),
                timeout=5.0,
            )
        except httpx.HTTPError:
            pass

    def can_manage_users(self) -> bool:
        return bool(SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)

    def update_password(self, access_token: str, password: str, profile: dict[str, str]) -> None:
        # 로그인한 사용자 자신의 세션으로 비밀번호를 바꿉니다. 이후 이전 비밀번호로는 로그인할 수 없습니다.
        try:
            res = httpx.put(
                f"{SUPABASE_URL}/auth/v1/user",
                headers=self._headers(access_token),
                json={"password": password, **({"data": profile} if profile else {})},
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(CONNECTION_ERROR_MESSAGE) from exc
        if res.status_code == 200:
            return
        err = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
        error_code = err.get("error_code", "")
        detail = PASSWORD_ERROR_MESSAGES.get(error_code, err.get("msg") or "비밀번호를 바꾸지 못했습니다.")
        raise AuthInputError(detail)

    def update_profile(self, access_token: str, profile: dict[str, str | None]) -> AuthUserModel:
        try:
            res = httpx.put(
                f"{SUPABASE_URL}/auth/v1/user",
                headers=self._headers(access_token),
                json={"data": profile},
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(CONNECTION_ERROR_MESSAGE) from exc
        if res.status_code != 200:
            raise AuthInputError("프로필을 저장하지 못했습니다.")
        return self._to_user(res.json())

    def clear_password_change(self, user_id: str, role: str | None) -> None:
        self._update_app_metadata(
            user_id,
            {"role": role, "must_change_password": False},
            "비밀번호는 바뀌었지만 계정 상태를 저장하지 못했습니다.",
        )

    def save_online_until(self, user_id: str, online_until: int | None) -> None:
        self._update_app_metadata(user_id, {"online_until": online_until}, "접속 상태를 저장하지 못했습니다.")

    def _update_app_metadata(self, user_id: str, values: dict, error_message: str) -> None:
        # app_metadata는 사용자가 직접 바꿀 수 없어 관리자 키로 저장합니다. 보낸 항목만 바뀌고 None은 지워집니다.
        try:
            res = httpx.put(
                f"{SUPABASE_URL}/auth/v1/admin/users/{user_id}",
                headers=self.admin_headers(),
                json={"app_metadata": values},
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(CONNECTION_ERROR_MESSAGE) from exc
        if res.status_code != 200:
            raise AuthConnectionError(error_message)

    @staticmethod
    def admin_headers() -> dict[str, str]:
        # 새 secret 키(sb_secret_)는 apikey 헤더로만 보내고, 기존 service_role JWT는 Authorization에도 보냅니다.
        headers = {"apikey": SUPABASE_SERVICE_ROLE_KEY}
        if not SUPABASE_SERVICE_ROLE_KEY.startswith("sb_"):
            headers["Authorization"] = f"Bearer {SUPABASE_SERVICE_ROLE_KEY}"
        return headers

    def _to_session(self, payload: dict) -> AuthSessionModel | None:
        access_token = payload.get("access_token")
        user = payload.get("user")
        if not access_token or not isinstance(user, dict):
            return None
        return AuthSessionModel(
            access_token=access_token,
            expires_in=int(payload.get("expires_in", 3600)),
            user=self._to_user(user),
        )

    @staticmethod
    def _to_user(user: dict) -> AuthUserModel:
        app_metadata = user.get("app_metadata") or {}
        user_metadata = user.get("user_metadata") or {}
        return AuthUserModel(
            email=user.get("email") or "",
            role=app_metadata.get("role"),
            id=user.get("id") or "",
            must_change_password=app_metadata.get("must_change_password") is True,
            nickname=clean_profile_text(user_metadata.get("nickname"), NICKNAME_MAX_LENGTH),
            team_role=clean_profile_text(user_metadata.get("team_role"), TEAM_ROLE_MAX_LENGTH),
        )
