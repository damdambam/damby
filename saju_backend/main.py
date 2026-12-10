# main python file for Saju

from fastapi import FastAPI

app = FastAPI()
app.include_router(titanic_router)
FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)