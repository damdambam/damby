from abc import ABC, abstractmethod

from backend.spokes.Workspace.titanic_backend.app.service.dtos.extract_dto import FeatureDto, PassengerDto, TitanicSummaryDto


class ExtractUseCase(ABC):
    """승객 데이터와 피처 정보를 조회합니다."""

    @abstractmethod
    def get_summary(self) -> TitanicSummaryDto: ...

    @abstractmethod
    def list_features(self) -> list[FeatureDto]: ...

    @abstractmethod
    def list_training_passengers(self) -> list[PassengerDto]: ...

    @abstractmethod
    def list_test_passengers(self) -> list[PassengerDto]: ...

    @abstractmethod
    def list_survivor_passengers(self) -> list[PassengerDto]: ...
