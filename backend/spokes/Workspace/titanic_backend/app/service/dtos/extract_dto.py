from dataclasses import dataclass


@dataclass
class PassengerDto:
    passenger_id: int
    survived: int | None
    pclass: int
    name: str
    gender: str
    age: float | None
    sib_sp: int
    parch: int
    ticket: str
    fare: float | None
    cabin: str | None
    embarked: str | None


@dataclass
class FeatureDto:
    feature_name: str
    label: str
    data_type: str
    scale: str
    missing_count: int
    missing_rate: float
    outlier_count: int | None
    default_use: bool
    method_options: list[str]


@dataclass
class TitanicSummaryDto:
    training_count: int
    test_count: int
    survivor_count: int
    survival_rate: float
