from fastapi import APIRouter, Depends, HTTPException, UploadFile

from backend.launcher.feature.model.feature_model import FeatureUploadResponse
from backend.launcher.feature.service.feature_service import MAX_FILE_BYTES, FeatureFileError, FeatureService
from backend.main_backend.main import _verify_supabase_user

# 로그인한 사용자만 파일을 올릴 수 있도록 메인 백엔드의 세션 검증을 그대로 사용합니다.
router = APIRouter(prefix="/feature", tags=["feature"], dependencies=[Depends(_verify_supabase_user)])
service = FeatureService()


@router.post("/upload", response_model=FeatureUploadResponse)
def upload_feature_file(file: UploadFile):
    # 제한보다 1바이트 더 읽어 용량 초과 여부를 Service에서 판단합니다.
    content = file.file.read(MAX_FILE_BYTES + 1)
    try:
        return service.upload(file.filename or "", content)
    except FeatureFileError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
