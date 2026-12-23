import html
import os

from backend.shared.auth.app.service.team_policy import is_joined_member, is_online
from backend.shared.auth.domain.constants.role_constants import AGENT_ROLE
from backend.spokes.Admin.admin_backend.app.service.dtos.user_dto import TeamMemberDto, UserDto, UserResultDto
from backend.spokes.Admin.admin_backend.app.service.exceptions.email_exception import EmailError
from backend.spokes.Admin.admin_backend.app.service.exceptions.user_exception import UserConfigError, UserMailError
from backend.spokes.Admin.admin_backend.app.service.ports.input.user_use_case import UserUseCase
from backend.spokes.Admin.admin_backend.app.service.ports.output.email_sender import EmailSender
from backend.spokes.Admin.admin_backend.app.service.ports.output.user_account_gateway import UserAccountGateway
from backend.spokes.Admin.admin_backend.domain.entities.email_model import EmailMessageModel

# 안내 메일의 로그인 주소입니다. 배포 환경에서는 환경변수로 설정합니다.
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")


class UserInteractor(UserUseCase):
    def __init__(self, gateway: UserAccountGateway, sender: EmailSender):
        self.gateway = gateway
        self.sender = sender

    def create(self, data: UserDto) -> UserResultDto:
        # 메일을 못 보내는 계정이 생기지 않도록 두 설정을 먼저 확인합니다.
        if not self.gateway.is_configured():
            raise UserConfigError("Supabase 관리자 키 설정이 누락되었습니다.")
        if not self.sender.is_configured():
            raise UserConfigError("Resend 설정이 누락되었습니다.")

        email = data.email.strip().lower()
        # 관리자가 정한 초기 비밀번호는 첫 로그인 후 사용자가 바꾸도록 표시합니다.
        self.gateway.create_user(email, data.password, AGENT_ROLE, must_change_password=True)
        try:
            self.sender.send(self._account_message(email, data.password))
        except EmailError as exc:
            raise UserMailError(f"계정은 만들었지만 안내 메일을 보내지 못했습니다. {exc}") from exc
        return UserResultDto(email=email)

    def list_team_members(self) -> list[TeamMemberDto]:
        """관리자를 포함해 지금 로그인해 있는 팀원만 반환합니다. 이메일 전체 주소는 내보내지 않습니다."""
        if not self.gateway.is_configured():
            raise UserConfigError("Supabase 관리자 키 설정이 누락되었습니다.")
        members = [user for user in self.gateway.list_users() if is_joined_member(user)]
        return [
            TeamMemberDto(
                id=user.id,
                name=user.nickname or user.email.split("@")[0],
                team_role=user.team_role,
                seat_number=seat_number,
            )
            for seat_number, user in enumerate(members)
            if is_online(user)
        ]

    @staticmethod
    def _account_message(email: str, password: str) -> EmailMessageModel:
        login_url = f"{FRONTEND_URL}/login"
        return EmailMessageModel(
            to=email,
            subject="Ask Damby 계정 안내",
            html=(
                "<p>Ask Damby Persona Management 계정이 만들어졌습니다.</p>"
                f"<p>이메일: {html.escape(email)}<br>초기 비밀번호: {html.escape(password)}</p>"
                f'<p><a href="{html.escape(login_url)}">{html.escape(login_url)}</a>에서 로그인해 주세요.'
                " 처음 로그인하면 비밀번호를 새로 정해야 합니다.</p>"
            ),
            attachments=[],
        )
