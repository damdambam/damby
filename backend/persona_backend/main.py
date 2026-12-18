# main python file for Saju

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Saju Backend")

FRONTEND_ORIGINS = [
    origin
    for origin in [
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        os.getenv("FRONTEND_ORIGIN", "").strip(),
    ]
    if origin
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

ZODIACS = [
    "원숭이띠",
    "닭띠",
    "개띠",
    "돼지띠",
    "쥐띠",
    "소띠",
    "호랑이띠",
    "토끼띠",
    "용띠",
    "뱀띠",
    "말띠",
    "양띠",
]

ELEMENTS = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"]


class SajuRequest(BaseModel):
    name: str
    birthDate: str


@app.get("/")
def root():
    return {"status": "ok", "service": "saju-backend"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/saju")
def get_saju(req: SajuRequest):
    parts = req.birthDate.split("-")
    year = int(parts[0]) if len(parts) > 0 and parts[0].isdigit() else 2000
    month = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 1
    day = int(parts[2]) if len(parts) > 2 and parts[2].isdigit() else 1

    zodiac = ZODIACS[year % 12]
    element = ELEMENTS[(year + month + day) % len(ELEMENTS)]

    return {
        "name": req.name.strip(),
        "birthDate": req.birthDate,
        "zodiac": zodiac,
        "element": element,
        "summary": (
            f"{req.name.strip()}님은 {zodiac}이며 {element}의 기운이 조화롭게 흐르는 사주입니다. "
            "계획한 일을 차분히 실행하면 좋은 결실을 얻을 수 있습니다."
        ),
    }


ZODIACS = [
    "원숭이띠",
    "닭띠",
    "개띠",
    "돼지띠",
    "쥐띠",
    "소띠",
    "호랑이띠",
    "토끼띠",
    "용띠",
    "뱀띠",
    "말띠",
    "양띠",
]

ELEMENTS = ["목(木)", "화(火)", "토(土)", "금(金)", "수(水)"]


class SajuRequest(BaseModel):
    name: str
    birthDate: str


@app.get("/")
def root():
    return {"status": "ok", "service": "saju-backend"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/saju")
def get_saju(req: SajuRequest):
    parts = req.birthDate.split("-")
    year = int(parts[0]) if len(parts) > 0 and parts[0].isdigit() else 2000
    month = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 1
    day = int(parts[2]) if len(parts) > 2 and parts[2].isdigit() else 1

    zodiac = ZODIACS[year % 12]
    element = ELEMENTS[(year + month + day) % len(ELEMENTS)]

    return {
        "name": req.name.strip(),
        "birthDate": req.birthDate,
        "zodiac": zodiac,
        "element": element,
        "summary": (
            f"{req.name.strip()}님은 {zodiac}이며 {element}의 기운이 조화롭게 흐르는 사주입니다. "
            "계획한 일을 차분히 실행하면 좋은 결실을 얻을 수 있습니다."
        ),
    }