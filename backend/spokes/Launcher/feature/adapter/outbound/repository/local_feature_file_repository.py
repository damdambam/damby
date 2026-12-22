from pathlib import Path
import re

from backend.spokes.Launcher.feature.app.service.ports.output.feature_file_repository import FeatureFileRepository

# feature/data 폴더에 저장합니다.
DATA_DIR = Path(__file__).resolve().parents[3] / "data"


class LocalFeatureFileRepository(FeatureFileRepository):
    def save(self, file_name: str, content: bytes) -> str:
        # 경로 구분자 등을 치환해 DATA_DIR 밖에 저장되지 않게 합니다.
        original = Path(re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", file_name))
        DATA_DIR.mkdir(exist_ok=True)
        saved_name = original.name
        number = 1
        while True:
            try:
                # "xb"는 같은 이름이 있으면 실패하므로 기존 파일을 덮어쓰지 않습니다.
                with open(DATA_DIR / saved_name, "xb") as file:
                    file.write(content)
                return saved_name
            except FileExistsError:
                saved_name = f"{original.stem} ({number}){original.suffix}"
                number += 1

    def read(self, saved_name: str) -> bytes:
        return (DATA_DIR / Path(saved_name).name).read_bytes()
