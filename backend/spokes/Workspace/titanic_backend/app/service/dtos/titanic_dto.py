from dataclasses import dataclass


@dataclass
class ModelScoreDto:
    model_name: str
    accuracy: float


@dataclass
class PredictionDto:
    passenger_id: int
    survived: int
