from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from backend.shared.auth.adapter.inbound.api.v1.dependency.session_dependency import verify_admin_user
from backend.shared.auth.app.service.dtos.login_dto import SessionUserDto
from backend.spokes.Admin.admin_backend.adapter.inbound.api.v1.schema.email_schema import EmailRequest, EmailResponse
from backend.spokes.Admin.admin_backend.adapter.outbound.email.resend_email_sender import ResendEmailSender
from backend.spokes.Admin.admin_backend.app.service.dtos.email_dto import EmailAttachmentDto, EmailDto
from backend.spokes.Admin.admin_backend.app.service.exceptions.email_exception import (
    EmailConfigError,
    EmailConnectionError,
    EmailError,
    EmailInputError,
    EmailRejectedError,
)
from backend.spokes.Admin.admin_backend.app.service.ports.input.email_use_case import EmailUseCase
from backend.spokes.Admin.admin_backend.app.service.use_cases.email_interactor import EmailInteractor

EMAIL_ERROR_STATUS = {
    EmailInputError: 400,
    EmailRejectedError: 400,
    EmailConfigError: 500,
    EmailConnectionError: 502,
}

router = APIRouter()
email_use_case: EmailUseCase = EmailInteractor(ResendEmailSender())


@router.post("/admin/email", response_model=EmailResponse)
def send_admin_email(
    data: Annotated[EmailRequest, Form()],
    files: Annotated[list[UploadFile], File()] = [],
    user: SessionUserDto = Depends(verify_admin_user),
):
    attachments = [EmailAttachmentDto(filename=file.filename, stream=file.file) for file in files]
    try:
        return email_use_case.send(EmailDto(**data.model_dump(), attachments=attachments))
    except EmailError as exc:
        raise HTTPException(status_code=EMAIL_ERROR_STATUS[type(exc)], detail=str(exc)) from exc
