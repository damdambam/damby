from pydantic import BaseModel


class FeatureUploadResponse(BaseModel):
    file_name: str
    saved_name: str
    row_count: int
    column_count: int
    columns: list[str]
    # columns와 같은 순서로 정렬된 앞부분 행
    preview_rows: list[list[str]]
