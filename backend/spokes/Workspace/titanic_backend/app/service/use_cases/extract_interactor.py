import csv
import logging
from pathlib import Path

import pandas as pd

from backend.spokes.Workspace.titanic_backend.app.service.dtos.extract_dto import FeatureDto, PassengerDto, TitanicSummaryDto
from backend.spokes.Workspace.titanic_backend.app.service.ports.input.extract_use_case import ExtractUseCase

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parents[3] / "data"

# 타깃(Survived)을 제외한 train.csv 컬럼: (한글명, 척도, 기본 사용 여부, 처리방법 후보 — 첫 항목이 기본값)
FEATURE_META = {
    "PassengerId": ("승객 번호", "명목", False, ["제거", "그대로 사용"]),
    "Pclass": ("객실 등급", "서열", True, ["그대로 사용", "원-핫 인코딩"]),
    "Name": ("이름", "명목", True, ["호칭(Title) 추출", "제거"]),
    "Sex": ("성별", "명목", True, ["레이블 인코딩", "원-핫 인코딩"]),
    "Age": ("나이", "비율", True, ["중앙값 대체", "평균 대체", "호칭별 중앙값 대체", "구간화", "결측 행 제거"]),
    "SibSp": ("형제·배우자 수", "비율", True, ["그대로 사용", "가족 수로 합치기", "제거"]),
    "Parch": ("부모·자녀 수", "비율", True, ["그대로 사용", "가족 수로 합치기", "제거"]),
    "Ticket": ("티켓 번호", "명목", False, ["제거", "접두어 추출"]),
    "Fare": ("요금", "비율", True, ["로그 변환", "그대로 사용", "구간화", "이상치 상한 처리"]),
    "Cabin": ("객실 번호", "명목", False, ["제거", "결측 여부 플래그", "갑판(첫 글자) 추출"]),
    "Embarked": ("탑승항", "명목", True, ["최빈값 대체 후 원-핫 인코딩", "결측 행 제거"]),
}


def read_csv(file_name):
    with (DATA_DIR / file_name).open(mode="r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def read_train():
    return read_csv("train.csv")


class ExtractInteractor(ExtractUseCase):
    def __init__(self):
        pass

    def extract_train_data(self, data=None):
        train_data = read_train()
        logger.info("train.csv 데이터 길이: %d", len(train_data))
        return train_data

    def extract_test_data(self):
        return read_csv("test.csv")

    def list_training_passengers(self):
        return [self._to_passenger(row) for row in self.extract_train_data()]

    def list_test_passengers(self):
        return [self._to_passenger(row) for row in self.extract_test_data()]

    def list_survivor_passengers(self):
        return [p for p in self.list_training_passengers() if p.survived == 1]

    def get_summary(self):
        train_data = self.extract_train_data()
        training_count = len(train_data)
        survivor_count = sum(1 for row in train_data if row.get("Survived") == "1")
        survival_rate = (
            round((survivor_count / training_count) * 100, 1)
            if training_count
            else 0
        )
        return TitanicSummaryDto(
            training_count=training_count,
            test_count=len(self.extract_test_data()),
            survivor_count=survivor_count,
            survival_rate=survival_rate,
        )

    # 피처 엔지니어링 표: train.csv 실측값(자료형·결측치·이상치) + 피처별 척도와 처리방법 후보
    def list_features(self):
        df = pd.read_csv(DATA_DIR / "train.csv")

        features = []
        for name, (label, scale, use, methods) in FEATURE_META.items():
            column = df[name]
            outlier_count = None
            if scale == "비율":
                q1, q3 = column.quantile([0.25, 0.75])
                iqr = q3 - q1
                outlier_count = int(((column < q1 - 1.5 * iqr) | (column > q3 + 1.5 * iqr)).sum())
            missing_count = int(column.isna().sum())
            features.append(FeatureDto(
                feature_name=name,
                label=label,
                data_type=str(column.dtype),
                scale=scale,
                missing_count=missing_count,
                missing_rate=round(missing_count / len(df) * 100, 1),
                outlier_count=outlier_count,
                default_use=use,
                method_options=methods,
            ))
        return features

    # CSV 원본 컬럼을 snake_case 필드와 자료형의 DTO로 변환합니다.
    @staticmethod
    def _to_passenger(row):
        def to_int(value):
            return int(value) if value else None

        def to_float(value):
            return float(value) if value else None

        return PassengerDto(
            passenger_id=int(row["PassengerId"]),
            survived=to_int(row.get("Survived")),
            pclass=int(row["Pclass"]),
            name=row["Name"],
            gender=row["Sex"],
            age=to_float(row["Age"]),
            sib_sp=int(row["SibSp"]),
            parch=int(row["Parch"]),
            ticket=row["Ticket"],
            fare=to_float(row["Fare"]),
            cabin=row["Cabin"] or None,
            embarked=row["Embarked"] or None,
        )


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    service = ExtractInteractor()
    service.extract_train_data()
