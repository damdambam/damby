from io import BytesIO
from pathlib import Path
import re
from zipfile import BadZipFile

import pandas as pd

from backend.launcher.feature.model.feature_model import FeatureUploadResponse

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
MAX_FILE_BYTES = 10 * 1024 * 1024
PREVIEW_ROW_COUNT = 20
# 국내 공공데이터 CSV는 CP949로 저장된 경우가 많아 UTF-8 다음으로 시도합니다.
CSV_ENCODINGS = ("utf-8-sig", "cp949")


class FeatureFileError(ValueError):
    """사용자에게 그대로 보여줄 수 있는 파일 오류입니다."""


class FeatureService:
    def upload(self, file_name: str, content: bytes) -> FeatureUploadResponse:
        if not content:
            raise FeatureFileError("빈 파일입니다.")
        if len(content) > MAX_FILE_BYTES:
            raise FeatureFileError("10MB 이하의 파일만 올릴 수 있습니다.")

        # 미리보기는 '007' 같은 값이 7로 바뀌지 않도록 원본 글자 그대로 읽습니다.
        table = self._parse(file_name, content, dtype=str, keep_default_na=False)
        if table.columns.empty:
            raise FeatureFileError("파일에 데이터가 없습니다.")

        return FeatureUploadResponse(
            file_name=file_name,
            saved_name=self._save(file_name, content),
            row_count=len(table),
            column_count=len(table.columns),
            columns=[str(column) for column in table.columns],
            preview_rows=table.head(PREVIEW_ROW_COUNT).fillna("").astype(str).values.tolist(),
        )

    def load_table(self, saved_name: str) -> pd.DataFrame:
        """저장된 파일을 숫자·결측치가 구분된 DataFrame으로 불러옵니다."""
        path = DATA_DIR / Path(saved_name).name
        return self._parse(path.name, path.read_bytes())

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

    @staticmethod
    def _save(file_name: str, content: bytes) -> str:
        # 경로 구분자 등을 치환해 DATA_DIR 밖에 저장되지 않게 합니다.
        original = Path(re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", file_name))
        DATA_DIR.mkdir(exist_ok=True)
        saved_name = original.name
        number = 1
        while True:
            try:
                # "xb"는 같은 이름이 있으면 실패하므로 기존 파일을 덮어쓰지 않습니다.
                with open(DATA_DIR / saved_name, "xb") as file:
                    file.write(content)
                return saved_name
            except FileExistsError:
                saved_name = f"{original.stem} ({number}){original.suffix}"
                number += 1
