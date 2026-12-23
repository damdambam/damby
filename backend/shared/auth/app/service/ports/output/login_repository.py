from abc import ABC, abstractmethod


class LoginRepository(ABC):
    """메일로 초대받아 들어온 팀원의 정보를 DB에 저장합니다."""

    @abstractmethod
    def is_configured(self) -> bool: ...

    @abstractmethod
    def record_login(self, email: str, name: str, team_role: str | None) -> None:
        """마지막 로그인 시각을 저장합니다. 처음 보는 팀원이면 이름과 역할까지 넣어 새로 만듭니다."""

    @abstractmethod
    def save_profile(self, email: str, name: str, team_role: str | None) -> None:
        """직접 적은 역할을 저장합니다. 처음 보는 팀원이면 이름까지 넣어 새로 만듭니다."""
