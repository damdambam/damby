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
    # 전체 팀원 중 들어온 순서(0부터)입니다. 접속한 사람이 바뀌어도 자리가 그대로입니다.
    seat_number: int
