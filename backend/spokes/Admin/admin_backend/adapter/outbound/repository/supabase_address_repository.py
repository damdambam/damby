import httpx

from backend.shared.auth.adapter.outbound.auth.supabase_auth_gateway import (
    SUPABASE_URL,
    SupabaseAuthGateway,
)
from backend.spokes.Admin.admin_backend.app.service.exceptions.user_exception import UserConnectionError
from backend.spokes.Admin.admin_backend.app.service.ports.output.address_repository import AddressRepository
from backend.spokes.Admin.admin_backend.domain.entities.address_model import AddressModel


class SupabaseAddressRepository(AddressRepository):
    """public.user 테이블을 읽습니다."""

    def list_addresses(self) -> list[AddressModel]:
        try:
            res = httpx.get(
                f"{SUPABASE_URL}/rest/v1/user",
                headers=SupabaseAuthGateway.admin_headers(),
                params={"select": "id,email,name,team,role", "email": "not.is.null"},
                timeout=10.0,
            )
        except httpx.HTTPError as exc:
            raise UserConnectionError("Supabase에 연결할 수 없습니다.") from exc
        if res.status_code != 200:
            raise UserConnectionError("주소록을 불러오지 못했습니다.")
        return [AddressModel(**row) for row in res.json()]
