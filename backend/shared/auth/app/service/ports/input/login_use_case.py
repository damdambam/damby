from abc import ABC, abstractmethod

from backend.shared.auth.app.service.dtos.login_dto import LoginDto, PasswordDto, ProfileDto, SessionDto, SessionUserDto


class LoginUseCase(ABC):
    """로그인, 세션 확인, Google 로그인, 로그아웃을 처리합니다."""

    @abstractmethod
    def login(self, data: LoginDto) -> SessionDto: ...

    @abstractmethod
    def get_user(self, access_token: str | None) -> SessionUserDto: ...

    @abstractmethod
    def google_authorize_url(self, code_verifier: str) -> str: ...

    @abstractmethod
    def exchange_oauth_code(self, code: str, code_verifier: str) -> SessionDto | None: ...

    @abstractmethod
    def logout(self, access_token: str | None) -> None: ...

    @abstractmethod
    def change_password(self, access_token: str | None, data: PasswordDto) -> SessionUserDto: ...

    @abstractmethod
    def update_profile(self, access_token: str | None, data: ProfileDto) -> SessionUserDto: ...
