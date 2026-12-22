from fastapi import APIRouter, Depends, HTTPException, UploadFile

from backend.shared.auth.adapter.inbound.api.v1.dependency.session_dependency import verify_admin_user
from backend.spokes.Launcher.feature.adapter.inbound.api.v1.schema.feature_schema import FeatureUploadResponse
from backend.spokes.Launcher.feature.adapter.outbound.repository.local_feature_file_repository import LocalFeatureFileRepository
from backend.spokes.Launcher.feature.app.service.exceptions.feature_exception import FeatureFileError
from backend.spokes.Launcher.feature.app.service.ports.input.feature_use_case import FeatureUseCase
from backend.spokes.Launcher.feature.app.service.use_cases.feature_interactor import MAX_FILE_BYTES, FeatureInteractor

# 관리자만 파일을 올릴 수 있도록 로그인 기능의 관리자 검증을 그대로 사용합니다.
router = APIRouter(prefix="/feature", tags=["feature"], dependencies=[Depends(verify_admin_user)])
feature_use_case: FeatureUseCase = FeatureInteractor(LocalFeatureFileRepository())


@router.post("/upload", response_model=FeatureUploadResponse)
def upload_feature_file(file: UploadFile):
    # 제한보다 1바이트 더 읽어 용량 초과 여부를 Interactor에서 판단합니다.
    content = file.file.read(MAX_FILE_BYTES + 1)
    try:
        return feature_use_case.upload(file.filename or "", content)
    except FeatureFileError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
