from dataclasses import dataclass


@dataclass
class UserDto:
    email: str
    password: str


@dataclass
class UserResultDto:
    email: str
