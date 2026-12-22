from backend.spokes.Workspace.titanic_backend.app.service.use_cases.titanic_interactor import TitanicInteractor


class TestTitanic:
    def test_titanic(self):
        service = TitanicInteractor()
        service.preprocess()
        scores = service.learning()

        for name, accuracy in sorted(
            scores.items(), key=lambda item: item[1], reverse=True
        ):
            print(f"{name}: {accuracy:.4f}")

        assert set(scores) == {
            "DecisionTree", "RandomForest", "LogisticRegression",
            "NaiveBayes", "SVM", "XGBoost",
        }
        assert all(0 <= accuracy <= 1 for accuracy in scores.values())
