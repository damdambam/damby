# main python file for Cctv

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.cctv_backend.controllers.cctv_controller import router as cctv_router

app = FastAPI(title="Cctv Backend")
app.include_router(cctv_router)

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
    return {"status": "ok", "service": "cctv-backend"}


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8082)
