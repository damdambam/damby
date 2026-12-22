from io import BytesIO
from pathlib import Path
from zipfile import BadZipFile

import pandas as pd

from backend.spokes.Launcher.feature.app.service.dtos.feature_dto import FeatureUploadDto
from backend.spokes.Launcher.feature.app.service.exceptions.feature_exception import FeatureFileError
from backend.spokes.Launcher.feature.app.service.ports.input.feature_use_case import FeatureUseCase
from backend.spokes.Launcher.feature.app.service.ports.output.feature_file_repository import FeatureFileRepository

MAX_FILE_BYTES = 10 * 1024 * 1024
PREVIEW_ROW_COUNT = 20
# 국내 공공데이터 CSV는 CP949로 저장된 경우가 많아 UTF-8 다음으로 시도합니다.
CSV_ENCODINGS = ("utf-8-sig", "cp949")


class FeatureInteractor(FeatureUseCase):
    def __init__(self, repository: FeatureFileRepository):
        self.repository = repository

    def upload(self, file_name: str, content: bytes) -> FeatureUploadDto:
        if not content:
            raise FeatureFileError("빈 파일입니다.")
        if len(content) > MAX_FILE_BYTES:
            raise FeatureFileError("10MB 이하의 파일만 올릴 수 있습니다.")

        # 미리보기는 '007' 같은 값이 7로 바뀌지 않도록 원본 글자 그대로 읽습니다.
        table = self._parse(file_name, content, dtype=str, keep_default_na=False)
        if table.columns.empty:
            raise FeatureFileError("파일에 데이터가 없습니다.")

        return FeatureUploadDto(
            file_name=file_name,
            saved_name=self.repository.save(file_name, content),
            row_count=len(table),
            column_count=len(table.columns),
            columns=[str(column) for column in table.columns],
            preview_rows=table.head(PREVIEW_ROW_COUNT).fillna("").astype(str).values.tolist(),
        )

    def load_table(self, saved_name: str) -> pd.DataFrame:
        """저장된 파일을 숫자·결측치가 구분된 DataFrame으로 불러옵니다."""
        return self._parse(Path(saved_name).name, self.repository.read(saved_name))

    @staticmethod
    def _parse(file_name: str, content: bytes, **options) -> pd.DataFrame:
        extension = Path(file_name).suffix.lower()
        if extension == ".xlsx":
            try:
                return pd.read_excel(BytesIO(content), engine="openpyxl", **options)
            except (BadZipFile, ValueError, KeyError, OSError) as exc:
                raise FeatureFileError("엑셀 파일을 읽을 수 없습니다.") from exc
        if extension != ".csv":
            raise FeatureFileError("CSV 또는 엑셀(.xlsx) 파일만 올릴 수 있습니다.")

        for encoding in CSV_ENCODINGS:
            try:
                return pd.read_csv(BytesIO(content), encoding=encoding, index_col=False, **options)
            except UnicodeDecodeError:
                continue
            except (pd.errors.ParserError, pd.errors.EmptyDataError) as exc:
                raise FeatureFileError("CSV 파일을 읽을 수 없습니다.") from exc
        raise FeatureFileError("CSV 파일의 인코딩을 확인해 주세요. (UTF-8 또는 CP949)")
