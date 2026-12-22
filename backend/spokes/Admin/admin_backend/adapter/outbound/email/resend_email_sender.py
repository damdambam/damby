import base64
import os

import httpx

from backend.spokes.Admin.admin_backend.app.service.exceptions.email_exception import EmailConnectionError, EmailRejectedError
from backend.spokes.Admin.admin_backend.app.service.ports.output.email_sender import EmailSender
from backend.spokes.Admin.admin_backend.domain.entities.email_model import EmailMessageModel

# 관리자 화면의 이메일 전송에 사용합니다. 키는 백엔드에만 둡니다.
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL", "onboarding@resend.dev")


class ResendEmailSender(EmailSender):
    def is_configured(self) -> bool:
        return bool(RESEND_API_KEY)

    def send(self, message: EmailMessageModel) -> str:
        # Resend 첨부 형식은 파일명 + base64 내용입니다.
        attachments = [
            {"filename": attachment.filename, "content": base64.b64encode(attachment.content).decode()}
            for attachment in message.attachments
        ]
        try:
            res = httpx.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
                json={
                    "from": RESEND_FROM_EMAIL,
                    "to": [message.to],
                    "subject": message.subject,
                    "html": message.html,
                    **({"attachments": attachments} if attachments else {}),
                },
                timeout=30.0,
            )
        except httpx.HTTPError as exc:
            raise EmailConnectionError("Resend 서버에 연결할 수 없습니다.") from exc

        payload = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
        if res.status_code != 200 or not payload.get("id"):
            reason = payload.get("message") or "이메일을 전송하지 못했습니다."
            raise EmailRejectedError(f"Resend가 전송을 거부했습니다: {reason}")
        return payload["id"]
