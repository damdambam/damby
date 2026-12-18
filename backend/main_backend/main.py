# main python file

import base64
from datetime import datetime
import hashlib
import html
import os
from pathlib import Path
import re
import secrets
from urllib.parse import urlencode

from dotenv import load_dotenv
from typing import Annotated

from fastapi import Depends, FastAPI, File, Form, HTTPException, Request, Response, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
import httpx
from pydantic import BaseModel, Field
from supabase import create_client

try:
    from supabase_auth.errors import AuthApiError
except ImportError:
    from gotrue.errors import AuthApiError

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
COOKIE_NAME = "sb_access_token"
# 배포(https) 환경에서만 true로 설정합니다. 로컬 http에서는 Secure 쿠키가 저장되지 않습니다.
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "").lower() == "true"
# Google 로그인 후 돌아올 주소입니다. 배포 환경에서는 환경변수로 설정합니다.
BACKEND_URL = os.getenv("BACKEND_URL", "http://127.0.0.1:8080").rstrip("/")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://127.0.0.1:5173").rstrip("/")
VERIFIER_COOKIE_NAME = "oauth_code_verifier"
# 관리자 화면에 접속할 수 있는 계정입니다. 설정하지 않으면 아무도 관리자가 아닙니다.
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "").strip().lower()
# 관리자 화면의 이메일 전송에 사용합니다. 키는 백엔드에만 둡니다.
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "")
RESEND_FROM_EMAIL = os.getenv("RESEND_FROM_EMAIL", "onboarding@resend.dev")
# Resend는 base64 인코딩 후 40MB까지 받으므로 원본 기준으로 여유 있게 제한합니다.
EMAIL_MAX_ATTACHMENTS = 10
EMAIL_MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024

app = FastAPI()
FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://askdamby.com", "https://www.askdamby.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

CAPITALS = {
    "한국": "서울",
    "대한민국": "서울",
    "미국": "워싱턴 D.C.",
    "일본": "도쿄",
    "중국": "베이징",
    "탄자니아": "도도마",
    "프랑스": "파리",
    "영국": "런던",
    "독일": "베를린",
    "이탈리아": "로마",
    "스페인": "마드리드",
    "캐나다": "오타와",
    "호주": "캔버라",
    "브라질": "브라질리아",
    "이집트": "카이로",
}

PLANETS = {
    "수성": "첫 번째",
    "금성": "두 번째",
    "지구": "세 번째",
    "화성": "네 번째",
    "목성": "다섯 번째",
    "토성": "여섯 번째",
    "천왕성": "일곱 번째",
    "해왕성": "여덟 번째",
}

CURRENCIES = {
    "한국": "원",
    "미국": "달러",
    "일본": "엔",
    "중국": "위안",
    "영국": "파운드",
}


# '한국 수도는 어디야?'와 같은 짧은 질문 형식만 받습니다.
CAPITAL_QUESTION = re.compile(
    r"(대한민국|한국|미국|일본|중국|탄자니아|프랑스|영국|독일|이탈리아|스페인|캐나다|호주|브라질|이집트)(?:\s*의)?\s*수도"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

# '지구는 몇번째 행성이야'
PLANET_QUESTION = re.compile(
    r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)\s*(?:는|은\s*)?몇\s*번째\s*행성"
    r"(?:이야|이에요|인가요)?\s*[?!.]*"
)

# '한국의 통화는 뭐야'
CURRENCY_QUESTION = re.compile(
    r"(한국|미국|중국|일본|영국)(?:\s*의)?\s*통화"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

AUTH_ERROR_MESSAGES = {
    "invalid_credentials": "이메일 또는 비밀번호가 올바르지 않습니다.",
    "email_not_confirmed": "이메일 인증이 완료되지 않았습니다.",
    "user_banned": "접근이 제한된 계정입니다.",
    "over_request_rate_limit": "로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.",
}


class LoginRequest(BaseModel):
    email: str
    password: str


class SessionUser(BaseModel):
    email: str
    is_admin: bool


class Question(BaseModel):
    question: str


class EmailRequest(BaseModel):
    to: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=254)
    subject: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=1, max_length=10000)


class EmailResponse(BaseModel):
    id: str


def _require_supabase_config() -> None:
    if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
        raise HTTPException(status_code=500, detail="Supabase 설정이 누락되었습니다.")


def _supabase_headers(access_token: str | None = None) -> dict[str, str]:
    headers = {"apikey": SUPABASE_PUBLISHABLE_KEY}
    if access_token:
        headers["Authorization"] = f"Bearer {access_token}"
    return headers


def _verify_supabase_user(request: Request) -> dict:
    _require_supabase_config()
    access_token = request.cookies.get(COOKIE_NAME)
    if not access_token:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")

    try:
        res = httpx.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers=_supabase_headers(access_token),
            timeout=10.0,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Supabase 인증 서버에 연결할 수 없습니다.") from exc

    if res.status_code != 200:
        raise HTTPException(status_code=401, detail="로그인 세션이 유효하지 않습니다.")

    user = res.json()
    if not isinstance(user, dict) or not user.get("id"):
        raise HTTPException(status_code=401, detail="로그인 세션이 유효하지 않습니다.")
    return user


def _to_session_user(user: dict) -> SessionUser:
    email = user.get("email") or ""
    return SessionUser(email=email, is_admin=bool(ADMIN_EMAIL) and email.lower() == ADMIN_EMAIL)


def _verify_admin_user(user: dict = Depends(_verify_supabase_user)) -> dict:
    if not _to_session_user(user).is_admin:
        raise HTTPException(status_code=403, detail="관리자만 사용할 수 있습니다.")
    return user


def _set_session_cookie(response: Response, access_token: str, expires_in: int) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=access_token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/",
        max_age=expires_in,
    )


@app.post("/login", response_model=SessionUser)
def login(data: LoginRequest, response: Response):
    _require_supabase_config()
    email = data.email.strip()
    if not email or not data.password:
        raise HTTPException(status_code=400, detail="이메일과 비밀번호를 입력해 주세요.")

    # 프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
    print(f"[LOGIN] email={email}, time={datetime.now().strftime('%Y-%m-%d %H:%M:%S')}", flush=True)

    try:
        res = httpx.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
            headers=_supabase_headers(),
            json={"email": email, "password": data.password},
            timeout=10.0,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Supabase 인증 서버에 연결할 수 없습니다.") from exc

    if res.status_code != 200:
        err = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
        error_code = err.get("error_code", "")
        detail = AUTH_ERROR_MESSAGES.get(
            error_code,
            err.get("msg") or err.get("error_description") or "Supabase 인증 승인을 받지 못했습니다.",
        )
        raise HTTPException(status_code=401, detail=detail)

    payload = res.json()
    access_token = payload.get("access_token")
    user = payload.get("user")
    if not access_token or not isinstance(user, dict):
        raise HTTPException(status_code=401, detail="Supabase 인증 승인을 받지 못했습니다.")

    _set_session_cookie(response, access_token, int(payload.get("expires_in", 3600)))
    return _to_session_user(user)


@app.get("/auth/google")
def google_login():
    _require_supabase_config()
    # PKCE: 로그인을 시작한 브라우저만 콜백을 완료할 수 있도록 검증값을 쿠키에 보관합니다.
    code_verifier = secrets.token_urlsafe(64)
    digest = hashlib.sha256(code_verifier.encode()).digest()
    query = urlencode(
        {
            "provider": "google",
            "redirect_to": f"{BACKEND_URL}/auth/callback",
            "code_challenge": base64.urlsafe_b64encode(digest).rstrip(b"=").decode(),
            "code_challenge_method": "s256",
        }
    )
    response = RedirectResponse(f"{SUPABASE_URL}/auth/v1/authorize?{query}", status_code=302)
    response.set_cookie(
        key=VERIFIER_COOKIE_NAME,
        value=code_verifier,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/auth",
        max_age=600,
    )
    return response


def _exchange_oauth_code(code: str, code_verifier: str) -> dict | None:
    """Supabase가 승인한 경우에만 세션 정보를 반환합니다."""
    if not code or not code_verifier:
        return None
    try:
        res = httpx.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=pkce",
            headers=_supabase_headers(),
            json={"auth_code": code, "code_verifier": code_verifier},
            timeout=10.0,
        )
    except httpx.HTTPError:
        return None
    if res.status_code != 200:
        return None
    payload = res.json()
    return payload if payload.get("access_token") and isinstance(payload.get("user"), dict) else None


@app.get("/auth/callback")
def google_callback(request: Request, code: str = ""):
    _require_supabase_config()
    session = _exchange_oauth_code(code, request.cookies.get(VERIFIER_COOKIE_NAME, ""))
    if session:
        landing_path = "/admin" if _to_session_user(session["user"]).is_admin else "/chat"
        response = RedirectResponse(f"{FRONTEND_URL}{landing_path}", status_code=302)
        _set_session_cookie(response, session["access_token"], int(session.get("expires_in", 3600)))
    else:
        response = RedirectResponse(f"{FRONTEND_URL}/login?error=google", status_code=302)
    response.delete_cookie(
        key=VERIFIER_COOKIE_NAME, path="/auth", secure=COOKIE_SECURE, httponly=True, samesite="lax"
    )
    return response


@app.get("/me", response_model=SessionUser)
def me(user: dict = Depends(_verify_supabase_user)):
    return _to_session_user(user)


@app.post("/logout")
def logout(request: Request, response: Response):
    access_token = request.cookies.get(COOKIE_NAME)
    if access_token and SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY:
        try:
            httpx.post(
                f"{SUPABASE_URL}/auth/v1/logout",
                headers=_supabase_headers(access_token),
                timeout=5.0,
            )
        except httpx.HTTPError:
            pass
    response.delete_cookie(key=COOKIE_NAME, path="/", secure=COOKIE_SECURE, httponly=True, samesite="lax")
    return {"ok": True}


@app.post("/chat")
def chat(data: Question, user: dict = Depends(_verify_supabase_user)):

    match = CAPITAL_QUESTION.fullmatch(data.question.strip())
    if match:
        country = match.group(1)
        return {"answer": f"{CAPITALS[country]}입니다."}

    match = PLANET_QUESTION.fullmatch(data.question.strip())
    if match:
        planet = match.group(1)
        return {"answer": f" 태양계에서 {PLANETS[planet]} 행성이에요."}

    match = CURRENCY_QUESTION.fullmatch(data.question.strip())
    if match:
        currency = match.group(1)
        return {"answer": f"{CURRENCIES[currency]}입니다."}

    return {"answer": "해당 정보가 없습니다."}


def _to_resend_attachments(files: list[UploadFile]) -> list[dict[str, str]]:
    """업로드 파일을 Resend 첨부 형식(파일명 + base64 내용)으로 바꿉니다."""
    if len(files) > EMAIL_MAX_ATTACHMENTS:
        raise HTTPException(status_code=400, detail=f"첨부 파일은 {EMAIL_MAX_ATTACHMENTS}개까지 보낼 수 있습니다.")

    attachments = []
    total = 0
    for file in files:
        content = file.file.read(EMAIL_MAX_ATTACHMENT_BYTES + 1 - total)
        total += len(content)
        if total > EMAIL_MAX_ATTACHMENT_BYTES:
            raise HTTPException(status_code=400, detail="첨부 파일은 모두 합쳐 25MB까지 보낼 수 있습니다.")
        if not content:
            raise HTTPException(status_code=400, detail=f"빈 파일은 첨부할 수 없습니다: {file.filename}")
        attachments.append({
            "filename": Path(file.filename or "attachment").name,
            "content": base64.b64encode(content).decode(),
        })
    return attachments


@app.post("/admin/email", response_model=EmailResponse)
def send_admin_email(
    data: Annotated[EmailRequest, Form()],
    files: Annotated[list[UploadFile], File()] = [],
    user: dict = Depends(_verify_admin_user),
):
    if not RESEND_API_KEY:
        raise HTTPException(status_code=500, detail="Resend 설정이 누락되었습니다.")
    attachments = _to_resend_attachments(files)

    # 관리자가 입력한 일반 텍스트를 HTML로 이스케이프하고 줄바꿈만 살립니다.
    body = "<br>".join(html.escape(line) for line in data.message.splitlines())
    try:
        res = httpx.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {RESEND_API_KEY}"},
            json={
                "from": RESEND_FROM_EMAIL,
                "to": [data.to.strip()],
                "subject": data.subject.strip(),
                "html": f"<p>{body}</p>",
                **({"attachments": attachments} if attachments else {}),
            },
            timeout=30.0,
        )
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Resend 서버에 연결할 수 없습니다.") from exc

    payload = res.json() if res.headers.get("content-type", "").startswith("application/json") else {}
    if res.status_code != 200 or not payload.get("id"):
        reason = payload.get("message") or "이메일을 전송하지 못했습니다."
        raise HTTPException(status_code=400, detail=f"Resend가 전송을 거부했습니다: {reason}")
    return EmailResponse(id=payload["id"])
