from abc import ABC, abstractmethod

from backend.spokes.Admin.admin_backend.domain.entities.address_model import AddressModel


class AddressRepository(ABC):
    """DB에 저장된 주소록을 읽습니다."""

    @abstractmethod
    def list_addresses(self) -> list[AddressModel]: ...
