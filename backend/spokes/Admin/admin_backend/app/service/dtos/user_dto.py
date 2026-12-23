from dataclasses import dataclass


@dataclass
class UserDto:
    email: str
    password: str


@dataclass
class UserResultDto:
    email: str


@dataclass
class TeamMemberDto:
    id: str
    name: str
    team_role: str | None
