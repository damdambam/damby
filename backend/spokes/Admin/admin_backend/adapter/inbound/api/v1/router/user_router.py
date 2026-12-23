from fastapi import APIRouter, Depends, HTTPException

from backend.shared.auth.adapter.inbound.api.v1.dependency.session_dependency import verify_admin_user, verify_team_user
from backend.shared.auth.app.service.dtos.login_dto import SessionUserDto
from backend.spokes.Admin.admin_backend.adapter.inbound.api.v1.schema.user_schema import (
    AddressResponse,
    TeamMemberResponse,
    UserRequest,
    UserResponse,
)
from backend.spokes.Admin.admin_backend.adapter.outbound.auth.supabase_user_account_gateway import SupabaseUserAccountGateway
from backend.spokes.Admin.admin_backend.adapter.outbound.email.resend_email_sender import ResendEmailSender
from backend.spokes.Admin.admin_backend.adapter.outbound.repository.supabase_address_repository import (
    SupabaseAddressRepository,
)
from backend.spokes.Admin.admin_backend.app.service.dtos.user_dto import UserDto
from backend.spokes.Admin.admin_backend.app.service.exceptions.user_exception import (
    UserConfigError,
    UserConflictError,
    UserConnectionError,
    UserError,
    UserMailError,
    UserRejectedError,
)
from backend.spokes.Admin.admin_backend.app.service.ports.input.user_use_case import UserUseCase
from backend.spokes.Admin.admin_backend.app.service.use_cases.user_interactor import UserInteractor

USER_ERROR_STATUS = {
    UserConflictError: 409,
    UserRejectedError: 400,
    UserConfigError: 500,
    UserConnectionError: 502,
    UserMailError: 502,
}

router = APIRouter()
user_use_case: UserUseCase = UserInteractor(
    SupabaseUserAccountGateway(), ResendEmailSender(), SupabaseAddressRepository()
)


@router.post("/admin/users", response_model=UserResponse)
def create_user(data: UserRequest, user: SessionUserDto = Depends(verify_admin_user)):
    try:
        return user_use_case.create(UserDto(**data.model_dump()))
    except UserError as exc:
        raise HTTPException(status_code=USER_ERROR_STATUS[type(exc)], detail=str(exc)) from exc


@router.get("/team/members", response_model=list[TeamMemberResponse])
def list_team_members(user: SessionUserDto = Depends(verify_team_user)):
    try:
        return user_use_case.list_team_members()
    except UserError as exc:
        raise HTTPException(status_code=USER_ERROR_STATUS[type(exc)], detail=str(exc)) from exc


@router.get("/admin/addresses", response_model=list[AddressResponse])
def list_addresses(user: SessionUserDto = Depends(verify_admin_user)):
    try:
        return user_use_case.list_addresses()
    except UserError as exc:
        raise HTTPException(status_code=USER_ERROR_STATUS[type(exc)], detail=str(exc)) from exc
