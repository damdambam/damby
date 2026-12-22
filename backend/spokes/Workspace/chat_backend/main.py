# main python file for Chat

import sys
import types
from pathlib import Path

PACKAGE = "backend.spokes.Workspace.chat_backend"
HERE = Path(__file__).resolve().parent
PROJECT_ROOT = HERE.parents[3] if len(HERE.parents) > 3 else None

if PROJECT_ROOT and (PROJECT_ROOT / "backend").is_dir():
    # 로컬: 프로젝트 루트를 추가해 backend.으로 시작하는 모듈을 찾습니다.
    sys.path.insert(0, str(PROJECT_ROOT))
else:
    # Vercel: 이 폴더만 배포되므로 backend.spokes... 패키지 이름을 이 폴더에 연결합니다.
    parts = PACKAGE.split(".")
    for i in range(1, len(parts) + 1):
        module = types.ModuleType(".".join(parts[:i]))
        module.__path__ = [str(HERE)] if i == len(parts) else []
        sys.modules.setdefault(module.__name__, module)

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.spokes.Workspace.chat_backend.adapter.inbound.api.v1.router.chat_router import router as chat_router

app = FastAPI(title="Chat Backend")
app.include_router(chat_router)

FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://askdamby.com", "https://www.askdamby.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/")
def root():
    return {"status": "ok", "service": "chat-backend"}


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8083)
