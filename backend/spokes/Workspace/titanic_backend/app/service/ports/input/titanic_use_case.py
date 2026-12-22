from abc import ABC, abstractmethod

from backend.spokes.Workspace.titanic_backend.app.service.dtos.titanic_dto import ModelScoreDto, PredictionDto


class TitanicUseCase(ABC):
    """학습 모델의 점수와 테스트 승객 예측을 제공합니다."""

    @abstractmethod
    def list_model_scores(self) -> list[ModelScoreDto]: ...

    @abstractmethod
    def predict_survival(self, model_name: str) -> list[PredictionDto]: ...
