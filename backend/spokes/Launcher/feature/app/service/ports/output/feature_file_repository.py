from abc import ABC, abstractmethod


class FeatureFileRepository(ABC):
    """업로드한 데이터 파일을 저장하고 읽습니다."""

    @abstractmethod
    def save(self, file_name: str, content: bytes) -> str:
        """저장한 파일 이름을 반환합니다."""

    @abstractmethod
    def read(self, saved_name: str) -> bytes: ...
