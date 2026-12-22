from pathlib import Path

from backend.spokes.Workspace.titanic_backend.app.service.use_cases.titanic_interactor import TitanicInteractor

OUTPUT_PATH = Path(__file__).resolve().parent / "submission.csv"


def main():
    service = TitanicInteractor()
    service.preprocess()

    # 교차검증 정확도가 가장 높은 전략으로 전체 train을 다시 학습합니다.
    scores = service.learning()
    best = max(service.strategies, key=lambda strategy: scores[strategy.name])

    service.postprocessing(best)
    rows = service.submit(OUTPUT_PATH)
    print(f"{best.name} (CV {scores[best.name]:.4f}): {len(rows)}행 → {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
