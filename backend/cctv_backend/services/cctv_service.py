from backend.cctv_backend.models.cctv_model import CctvModel


class CctvService:
    def fetch_initial_data(self) -> CctvModel:
        # TODO: 데이터 조회 로직 구현
        return CctvModel()

    def increment(self, current: CctvModel) -> CctvModel:
        return current.model_copy(update={"count": current.count + 1})
