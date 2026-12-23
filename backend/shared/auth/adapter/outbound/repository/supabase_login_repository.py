from datetime import datetime, timezone

import httpx

from backend.shared.auth.adapter.outbound.auth.supabase_auth_gateway import (
    SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_URL,
    SupabaseAuthGateway,
)
from backend.shared.auth.app.service.exceptions.auth_exception import AuthConnectionError
from backend.shared.auth.app.service.ports.output.login_repository import LoginRepository

SAVE_ERROR_MESSAGE = "사용자 정보를 DB에 저장하지 못했습니다."


class SupabaseLoginRepository(LoginRepository):
    """public.user 테이블을 씁니다. 비밀번호는 Supabase Auth가 관리하므로 저장하지 않습니다."""

    def is_configured(self) -> bool:
        return bool(SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)

    def record_login(self, email: str, name: str, team_role: str | None) -> None:
        login = {"last_login_at": datetime.now(timezone.utc).isoformat()}
        if not self._update(email, login):
            self._insert({"email": email, "name": name, "role": team_role, **login})

    def save_profile(self, email: str, name: str, team_role: str | None) -> None:
        # 이미 있는 행의 이름은 관리자가 정한 실명이므로 바꾸지 않고, 역할은 적었을 때만 바꿉니다.
        changes = {"email": email, **({"role": team_role} if team_role else {})}
        if not self._update(email, changes):
            self._insert({"email": email, "name": name, "role": team_role})

    def _update(self, email: str, values: dict[str, str | None]) -> bool:
        """해당 이메일의 행이 없으면 False를 반환합니다."""
        res = self._request("PATCH", values, {"email": f"eq.{email}", "select": "id"})
        return bool(res.json())

    def _insert(self, values: dict[str, str | None]) -> None:
        self._request("POST", values, {"select": "id"})

    @staticmethod
    def _request(method: str, values: dict[str, str | None], params: dict[str, str]) -> httpx.Response:
        try:
            res = httpx.request(
                method,
                f"{SUPABASE_URL}/rest/v1/user",
                headers={**SupabaseAuthGateway.admin_headers(), "Prefer": "return=representation"},
                params=params,
                json=values,
                timeout=5.0,
            )
        except httpx.HTTPError as exc:
            raise AuthConnectionError(SAVE_ERROR_MESSAGE) from exc
        if res.status_code not in (200, 201):
            raise AuthConnectionError(SAVE_ERROR_MESSAGE)
        return res
