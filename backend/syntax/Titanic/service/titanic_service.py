import csv
import logging
from pathlib import Path

logger = logging.getLogger(__name__)


class TitanicService:
    def __init__(self):
        pass

    def extract_train_data(self, data=None):
        csv_path = Path(__file__).resolve().parent.parent / "data" / "train.csv"
        with csv_path.open(mode="r", encoding="utf-8", newline="") as f:
            train_data = list(csv.DictReader(f))
        logger.info("train.csv 데이터 길이: %d", len(train_data))
        return train_data


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    service = TitanicService()
    service.extract_train_data()
    