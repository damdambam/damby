import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from backend.spokes.Workspace.titanic_backend.app.service.dtos.predict_dto import SurvivalDto
from backend.spokes.Workspace.titanic_backend.app.service.ports.input.predict_use_case import PredictUseCase
from backend.spokes.Workspace.titanic_backend.domain.entities.titanic_model import TitanicModel
from backend.spokes.Workspace.titanic_backend.domain.strategy.xgboost_strategy import XGBoostStrategy
from .extract_interactor import read_train


class PredictInteractor(PredictUseCase):
    """성별·나이·객실 등급만으로 한 명의 생존 여부를 예측합니다."""

    FEATURE_COLUMNS = ["Pclass", "Gender", "AgeGroup"]

    # 세 피처만 쓴 5-fold 교차검증(5회 반복, 시드 42) 정확도는 XGBoost 0.788로 다른 모델과 비슷합니다.
    # SVM은 남성을 나이·등급과 관계없이 모두 사망으로 예측해, 나이가 반영되는 XGBoost를 사용합니다.
    # 서비스를 생성할 때 한 번만 학습하고, 이후 요청에서는 예측만 합니다.
    def __init__(self):
        rows = read_train()
        train = pd.DataFrame(
            [TitanicModel.from_row(row).to_features() for row in rows],
            columns=self.FEATURE_COLUMNS,
        )
        label = [int(row["Survived"]) for row in rows]

        preprocessing = ColumnTransformer([
            ("nominal", OneHotEncoder(handle_unknown="ignore"), ["Gender"]),
            ("ordinal", StandardScaler(), ["Pclass", "AgeGroup"]),
        ])
        self.estimator = Pipeline([
            ("preprocessing", preprocessing),
            ("model", XGBoostStrategy().create_model()),
        ])
        self.estimator.fit(train, label)

    def predict(self, gender: str, age: float, pclass: int) -> SurvivalDto:
        # 학습과 같은 인코딩을 쓰기 위해 TitanicModel을 거치며, 입력받지 않은 값은 예측에 쓰이지 않습니다.
        passenger = TitanicModel(
            passenger_id=0, survived=None, pclass=pclass, name="",
            gender=gender, age=age, sib_sp=0, parch=0, ticket="",
            fare=None, cabin=None, embarked=None,
        )
        features = pd.DataFrame(
            [passenger.to_features()], columns=self.FEATURE_COLUMNS
        )
        return SurvivalDto(survived=int(self.estimator.predict(features)[0]))
