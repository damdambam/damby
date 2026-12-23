from dataclasses import dataclass


@dataclass
class AddressModel:
    id: int
    email: str
    name: str | None
    team: str | None
    role: str | None
