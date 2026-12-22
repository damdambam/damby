from typing import Literal

from pydantic import BaseModel, Field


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


class TitanicSummaryResponse(BaseModel):
    training_count: int
    test_count: int
    survivor_count: int
    survival_rate: float
