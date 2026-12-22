# main python file for Titanic

import sys
from pathlib import Path

# 어느 폴더에서 실행해도 backend.으로 시작하는 모듈을 찾도록 프로젝트 루트를 추가합니다.
sys.path.insert(0, str(Path(__file__).resolve().parents[4]))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.spokes.Workspace.titanic_backend.adapter.inbound.api.v1.router.titanic_router import router as titanic_router

app = FastAPI(title="Titanic Backend")
app.include_router(titanic_router)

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
    return {"status": "ok", "service": "titanic-backend"}


@app.get("/health")
def health():
    return {"status": "ok"}
