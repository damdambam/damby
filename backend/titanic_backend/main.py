# main python file for Titanic

import sys
from pathlib import Path

# Vercel(이 폴더 기준)과 프로젝트 루트 실행 모두에서 내부 모듈을 찾도록 합니다.
sys.path.insert(0, str(Path(__file__).resolve().parent))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from controller.titanic_controller import router as titanic_router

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
