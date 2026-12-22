import os

import httpx

from backend.spokes.Admin.admin_backend.app.service.exceptions.user_exception import (
    UserConflictError,
    UserConnectionError,
    UserRejectedError,
)
from backend.spokes.Admin.admin_backend.app.service.ports.output.user_account_gateway import UserAccountGateway

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
# 사용자 생성용 관리자 키입니다. 백엔드에만 두고 프론트로 보내지 않습니다.
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")


class SupabaseUserAccountGateway(UserAccountGateway):
    def is_configured(self) -> bool:
        return bool(SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY)

    @staticmethod
    def _headers() -> dict[str, str]:
        # 새 secret 키(sb_secret_)는 apikey 헤더로만 보내고, 기존 service_role JWT는 Authorization에도 보냅니다.
        headers = {"apikey": SUPABASE_SERVICE_ROLE_KEY}
        if not SUPABASE_SERVICE_ROLE_KEY.startswith("sb_"):
            headers["Authorization"] = f"Bearer {SUPABASE_SERVICE_ROLE_KEY}"
        return headers

    def create_user(self, email: str, password: str, role: str, must_change_password: bool) -> None:
        try:
            res = httpx.post(
                f"{SUPABASE_URL}/auth/v1/admin/users",
                headers=self._headers(),
                json={
                    "email": email,
                    "password": password,
                    "email_confirm": True,
                    "app_metadata": {"role": role, "must_change_password": must_change_password},
                },
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise UserConnectionError("Supabase 인증 서버에 연결할 수 없습니다.") from exc

        if res.status_code in (200, 201):
            return
        err = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
        if err.get("error_code") == "email_exists":
            raise UserConflictError("이미 등록된 이메일입니다.")
        reason = err.get("msg") or err.get("message") or "계정을 만들지 못했습니다."
        raise UserRejectedError(f"Supabase가 계정 생성을 거부했습니다: {reason}")
