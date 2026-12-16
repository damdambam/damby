import sys
from pathlib import Path
from typing import Literal

backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import APIRouter, FastAPI
from pydantic import BaseModel, Field
import uvicorn
from backend.titanic_backend.service.extract_service import ExtractService
from backend.titanic_backend.service.predict_service import PredictService
from backend.titanic_backend.service.titanic_service import TitanicService

router = APIRouter()
service = ExtractService()
predict_service = PredictService()


class PassengerResponse(BaseModel):
    passenger_id: int
    survived: int | None
    pclass: int
    name: str
    gender: str
    age: float | None
    sib_sp: int
    parch: int
    ticket: str
    fare: float | None
    cabin: str | None
    embarked: str | None


class FeatureResponse(BaseModel):
    feature_name: str
    label: str
    data_type: str
    scale: str
    missing_count: int
    missing_rate: float
    outlier_count: int | None
    default_use: bool
    method_options: list[str]


class ModelScoreResponse(BaseModel):
    model_name: str
    accuracy: float


class PredictionRequest(BaseModel):
    model_name: Literal[
        "DecisionTree", "RandomForest", "LogisticRegression",
        "NaiveBayes", "SVM", "XGBoost",
    ]


class PredictionResponse(BaseModel):
    passenger_id: int
    survived: int


class SurvivalRequest(BaseModel):
    gender: Literal["male", "female"]
    age: float = Field(ge=0, le=120)
    pclass: Literal[1, 2, 3]


class SurvivalResponse(BaseModel):
    survived: int


@router.get("/titanic/features", response_model=list[FeatureResponse])
async def get_features():
    return service.list_features()


@router.get("/titanic/training", response_model=list[PassengerResponse])
async def get_training_passengers():
    return service.list_training_passengers()


@router.get("/titanic/test", response_model=list[PassengerResponse])
async def get_test_passengers():
    return service.list_test_passengers()


@router.get("/titanic/survivors", response_model=list[PassengerResponse])
async def get_survivor_passengers():
    return service.list_survivor_passengers()


# 학습은 CPU 작업이므로 이벤트 루프를 막지 않도록 def로 선언하고,
# TitanicService는 상태를 가지므로 요청마다 새로 생성합니다.
@router.get("/titanic/models/scores", response_model=list[ModelScoreResponse])
def get_model_scores():
    return TitanicService().list_model_scores()


@router.post("/titanic/predictions", response_model=list[PredictionResponse])
def create_predictions(request: PredictionRequest):
    return TitanicService().predict_survival(request.model_name)


@router.get("/titanic")
async def get_titanic():
    train_data = service.extract_train_data()
    training_count = len(train_data)
    survivor_count = sum(1 for row in train_data if row.get("Survived") == "1")
    survival_rate = (
        round((survivor_count / training_count) * 100, 1)
        if training_count
        else 0
    )

    test_csv = Path(__file__).resolve().parents[1] / "data" / "test.csv"
    test_count = 0
    if test_csv.exists():
        import csv

        with test_csv.open(mode="r", encoding="utf-8", newline="") as f:
            test_count = sum(1 for _ in csv.DictReader(f))

    return {
        "training_count": training_count,
        "test_count": test_count,
        "survivor_count": survivor_count,
        "survival_rate": survival_rate,
    }


@router.post("/predict", response_model=SurvivalResponse)
def predict(request: SurvivalRequest):
    return predict_service.predict(request.gender, request.age, request.pclass)


if __name__ == "__main__":
    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8081)
