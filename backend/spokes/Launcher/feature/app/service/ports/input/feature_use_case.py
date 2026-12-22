from abc import ABC, abstractmethod

import pandas as pd

from backend.spokes.Launcher.feature.app.service.dtos.feature_dto import FeatureUploadDto


class FeatureUseCase(ABC):
    """관리자가 올린 데이터 파일을 확인하고 저장합니다."""

    @abstractmethod
    def upload(self, file_name: str, content: bytes) -> FeatureUploadDto: ...

    @abstractmethod
    def load_table(self, saved_name: str) -> pd.DataFrame: ...
