# main python file

import sys
from pathlib import Path

from dotenv import load_dotenv

# 어느 폴더에서 실행해도 backend.으로 시작하는 모듈을 찾도록 프로젝트 루트를 추가합니다.
sys.path.insert(0, str(Path(__file__).resolve().parents[4]))
# 아래 모듈들이 import될 때 환경변수를 읽으므로 .env를 먼저 불러옵니다.
load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.shared.auth.adapter.inbound.api.v1.router.login_router import router as login_router
from backend.spokes.Admin.admin_backend.adapter.inbound.api.v1.router.email_router import router as email_router
from backend.spokes.Workspace.chat_backend.adapter.inbound.api.v1.router.chat_router import router as chat_router
from backend.spokes.Launcher.feature.adapter.inbound.api.v1.router.feature_router import router as feature_router

app = FastAPI()
app.include_router(login_router)
app.include_router(chat_router)
app.include_router(email_router)
app.include_router(feature_router)

FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://askdamby.com", "https://www.askdamby.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
