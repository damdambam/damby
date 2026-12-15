import sys
from pathlib import Path

backend_dir = str(Path(__file__).resolve().parents[1])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import APIRouter, FastAPI
from pydantic import BaseModel
import uvicorn
from service.extract_service import ExtractService

router = APIRouter()
service = ExtractService()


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


if __name__ == "__main__":
    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8081)