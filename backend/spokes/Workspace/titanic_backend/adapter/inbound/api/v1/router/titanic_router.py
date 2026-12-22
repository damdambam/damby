import sys
from pathlib import Path

backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import APIRouter, FastAPI
import uvicorn

from backend.spokes.Workspace.titanic_backend.adapter.inbound.api.v1.schema.titanic_schema import (
    FeatureResponse,
    ModelScoreResponse,
    PassengerResponse,
    PredictionRequest,
    PredictionResponse,
    SurvivalRequest,
    SurvivalResponse,
    TitanicSummaryResponse,
)
from backend.spokes.Workspace.titanic_backend.app.service.ports.input.extract_use_case import ExtractUseCase
from backend.spokes.Workspace.titanic_backend.app.service.ports.input.predict_use_case import PredictUseCase
from backend.spokes.Workspace.titanic_backend.app.service.ports.input.titanic_use_case import TitanicUseCase
from backend.spokes.Workspace.titanic_backend.app.service.use_cases.extract_interactor import ExtractInteractor
from backend.spokes.Workspace.titanic_backend.app.service.use_cases.predict_interactor import PredictInteractor
from backend.spokes.Workspace.titanic_backend.app.service.use_cases.titanic_interactor import TitanicInteractor

router = APIRouter()
extract_use_case: ExtractUseCase = ExtractInteractor()
predict_use_case: PredictUseCase = PredictInteractor()


@router.get("/titanic/features", response_model=list[FeatureResponse])
async def get_features():
    return extract_use_case.list_features()


@router.get("/titanic/training", response_model=list[PassengerResponse])
async def get_training_passengers():
    return extract_use_case.list_training_passengers()


@router.get("/titanic/test", response_model=list[PassengerResponse])
async def get_test_passengers():
    return extract_use_case.list_test_passengers()


@router.get("/titanic/survivors", response_model=list[PassengerResponse])
async def get_survivor_passengers():
    return extract_use_case.list_survivor_passengers()


# 학습은 CPU 작업이므로 이벤트 루프를 막지 않도록 def로 선언하고,
# TitanicInteractor는 상태를 가지므로 요청마다 새로 생성합니다.
@router.get("/titanic/models/scores", response_model=list[ModelScoreResponse])
def get_model_scores():
    titanic_use_case: TitanicUseCase = TitanicInteractor()
    return titanic_use_case.list_model_scores()


@router.post("/titanic/predictions", response_model=list[PredictionResponse])
def create_predictions(request: PredictionRequest):
    titanic_use_case: TitanicUseCase = TitanicInteractor()
    return titanic_use_case.predict_survival(request.model_name)


@router.get("/titanic", response_model=TitanicSummaryResponse)
async def get_titanic():
    return extract_use_case.get_summary()


@router.post("/predict", response_model=SurvivalResponse)
def predict(request: SurvivalRequest):
    return predict_use_case.predict(request.gender, request.age, request.pclass)


if __name__ == "__main__":
    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8081)
