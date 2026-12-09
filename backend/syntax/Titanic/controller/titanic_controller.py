import sys
from pathlib import Path

backend_dir = str(Path(__file__).resolve().parents[3])
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from fastapi import APIRouter, FastAPI
import uvicorn
from syntax.Titanic.service.titanic_service import TitanicService

router = APIRouter()
service = TitanicService()


@router.get("/titanic")
async def get_titanic():
    train_data = service.extract_train_data()
    training_count = len(train_data)
    survivor_count = sum(1 for row in train_data if row.get("Survived") == "1")
    survival_rate = (
        round((survivor_count / training_count) * 100, 1)
        if training_count
        else 0
    )

    test_csv = Path(__file__).resolve().parents[1] / "data" / "test.csv"
    test_count = 0
    if test_csv.exists():
        import csv

        with test_csv.open(mode="r", encoding="utf-8", newline="") as f:
            test_count = sum(1 for _ in csv.DictReader(f))

    return {
        "training_count": training_count,
        "test_count": test_count,
        "survivor_count": survivor_count,
        "survival_rate": survival_rate,
    }


if __name__ == "__main__":
    app = FastAPI()
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8080)