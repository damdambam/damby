from backend.cctv_backend.models.cctv_model import CctvModel, read_cctv_by_district


class CCTVServie:
    def __init__(self):
        pass

    def fetch_cctv_by_district(self) -> list[CctvModel]:
        return read_cctv_by_district()
