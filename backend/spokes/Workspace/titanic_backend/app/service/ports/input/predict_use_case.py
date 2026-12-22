from abc import ABC, abstractmethod

from backend.spokes.Workspace.titanic_backend.app.service.dtos.predict_dto import SurvivalDto


class PredictUseCase(ABC):
    """입력받은 한 명의 생존 여부를 예측합니다."""

    @abstractmethod
    def predict(self, gender: str, age: float, pclass: int) -> SurvivalDto: ...
