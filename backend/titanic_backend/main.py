# main python file for Titanic

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.titanic_backend.controller.titanic_controller import router as titanic_router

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
