# CLAUDE.md — Personal Assistant Agent Harness

> 이 문서는 프로젝트 규칙 및 검증 하네스입니다. [AGENTS.md](./AGENTS.md)는 `@CLAUDE.md`로 이 문서를 참조합니다.

---

## 1. 핵심 아키텍처 불변 규칙 (Frontend ↔ Backend ↔ Supabase)

모든 데이터 입력과 출력은 **반드시 백엔드(`backend/`)를 단일 게이트웨이로 거쳐** 처리합니다.

### 데이터 흐름
- **입력 흐름**: `Frontend (frontend/)` → `Backend (backend/spokes/Admin/main_backend/main.py, :8080)` → `Supabase`
- **출력 흐름**: `Supabase` → `Backend (backend/spokes/Admin/main_backend/main.py, :8080)` → `Frontend (frontend/)`
- **Chat**: `/chat`은 로그인 없이 사용하는 별도 백엔드(`backend/spokes/Workspace/chat_backend/main.py`, :8083)에서 처리하며 Supabase에 연결하지 않습니다.

### 절대 금지 사항 (Hard Constraints)
1. **프론트엔드 → Supabase 직접 연결 금지**
   - `frontend/` 코드에서 `*.supabase.co`, `@supabase/supabase-js`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SUPABASE_*` 등 Supabase URL·키·SDK를 직접 사용하거나 노출하지 않습니다.
2. **프론트엔드 통신 단일화**
   - 프론트엔드의 모든 API 호출은 `frontend/lib/api.ts`의 `api()`(`credentials: "include"`)를 통해서만 백엔드로 전송합니다.
   - 로그인 화면(`frontend/components/login-form.tsx`)과 채팅 화면(`frontend/app/chat/page.tsx`) 등 모든 UI는 직접 `fetch`로 외부 서비스에 접근하지 않고 백엔드 엔드포인트(`/login`, `/me`, `/logout`, `/chat` 등)만 호출합니다.
3. **백엔드 전담 검증 및 세션 경계**
   - `backend/spokes/Admin/main_backend/.env`의 Supabase 설정(`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` 등)은 `backend/spokes/Admin/main_backend/main.py`에서만 로드합니다.
   - Supabase가 승인(`200 OK`)한 경우에만 `HttpOnly` 세션 쿠키(`sb_access_token`)를 발급하고, 실패·미인증·만료 요청에는 쿠키를 발급하지 않으며 `400`/`401`로 차단합니다.
   - 프론트엔드로 반환하는 모든 출력(사용자 정보, 에러 메시지, DB/API 결과)은 백엔드에서 검증·정제한 형태로만 전달합니다.

---

## 2. 표준 기술 스택 (Standard Tech Stack)

| 영역 | 표준 |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| UI | shadcn/ui |
| CSS | Tailwind CSS |
| Global State | Zustand |
| Icon | Lucide React |
| Backend | FastAPI |
| Database / Auth | Supabase |
| Package Manager | npm |
| Linter | ESLint |

### 기존 코드 리팩터링
- 기존 React/Vite 기반 프론트엔드를 Next.js App Router 기반으로 전환합니다.
- 표준 기술 스택과 일치하지 않는 기존 코드는 리팩터링합니다.
- 기존 UI 컴포넌트는 shadcn/ui와 Tailwind CSS 기반으로 전환합니다.
- 클라이언트 전역 상태는 Zustand로 통합합니다.
- 역할이 중복되는 기존 라이브러리는 대체 후 제거합니다.
- 기존 서비스의 기능과 비즈니스 로직은 유지합니다.
- FastAPI를 통한 Supabase 단일 게이트웨이 구조는 반드시 유지합니다.
- 본 리팩터링은 외과적 수정 원칙(6장 3항)의 승인된 예외로 적용하되, 전환에 필요한 범위만 변경합니다.

---

## 3. 의존성 통제 (Dependency Control)
- 표준 기술 스택을 임의로 변경하지 않습니다.
- 기존 표준 라이브러리와 컴포넌트를 우선 재사용합니다.
- 표준 기술 스택으로 전환하는 데 필요한 의존성 설치 및 제거는 허용합니다.
- 그 외 신규 라이브러리 설치 및 버전 변경은 사용자 승인을 받습니다. 승인된 의존성은 `frontend/scripts/check-deps.mjs`의 `APPROVED` 목록에 추가합니다.
- shadcn/ui 공식 필수 의존성은 허용합니다.
- MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등 표준 기술과 역할이 중복되는 라이브러리의 설치 및 사용을 금지합니다.

---

## 4. 코드 품질 통제 (Code Quality Control)
- TypeScript strict 모드를 강제합니다.
- 명시적 `any` 및 타입 검사 우회를 금지합니다.
- ESLint Error 0, Warning 0을 강제합니다.
- `eslint-disable`, `@ts-ignore`, `@ts-nocheck` 사용을 금지합니다.
- 미사용 변수 및 import를 제거합니다.
- React Hooks 규칙을 엄격하게 준수합니다.
- ESLint 검사 대상에서 소스 파일을 임의로 제외하지 않습니다.
- 오류 해결을 목적으로 검사 규칙을 완화하거나 비활성화하지 않습니다.
- 하네스 및 품질 검증 설정을 사용자 승인 없이 변경하지 않습니다.

---

## 5. Next.js 개발 규칙 (Next.js Rules)
- Server Component를 우선 사용합니다.
- 필요한 경우에만 Client Component를 사용합니다.
- 지역 상태는 React 기본 기능으로 관리합니다.
- 클라이언트 전역 상태는 Zustand로 관리합니다.
- 모든 업무 데이터 및 인증 요청은 FastAPI를 경유합니다.
- Next.js 내부에 FastAPI의 비즈니스 로직을 중복 구현하지 않습니다.

---

## 6. 데이터 매핑 및 네이밍 규칙

영문 키 사용 강제: 프론트엔드, 백엔드, 데이터베이스 간에 전달되는 모든 API 요청 및 응답 데이터의 키는 반드시 의미가 명확한 영어로 작성한다. 한글 키를 사용하지 않는다.

네이밍 컨벤션 통일: API 요청·응답 필드와 데이터베이스 컬럼은 snake_case를 사용한다. 동일한 의미의 데이터는 모든 계층에서 동일한 필드명을 사용하는 것을 원칙으로 한다.

Service 계층 매핑 원칙: 데이터의 필드명 변환, 필드 선별, 자료형 변환, 데이터 조합 및 비즈니스 목적의 가공은 반드시 백엔드 Service 계층에서 수행한다.

Router 역할 제한: Router는 요청 수신, Pydantic을 통한 입력 검증, Service 호출 및 HTTP 응답 반환만 담당한다. 비즈니스 로직과 데이터 매핑 로직을 직접 구현하지 않는다.

Frontend 역할 제한: 프론트엔드는 백엔드가 정의한 API 응답 구조를 그대로 사용한다. 백엔드 데이터 구조의 불일치를 해결하기 위한 임의의 필드명 변경이나 비즈니스 데이터 가공을 금지한다. 단, 화면 표시를 위한 포맷팅은 허용한다.

API 계약 명시: API의 요청 및 응답 구조는 Pydantic 모델과 TypeScript 타입 또는 인터페이스를 통해 명시적으로 정의한다.

한글 사용 범위: 한글은 화면의 레이블, 안내 문구, 사용자 입력값 등 표현 영역에서 사용하며, API 키와 데이터베이스 컬럼명으로 사용하지 않는다.

임의 매핑 금지: 기존 API 필드명을 임의로 변경하거나 중복 필드를 생성하지 않는다. 매핑 구조 변경이 필요한 경우 관련 Service, Pydantic 모델, TypeScript 타입을 일관되게 수정한다.

## 7. 카파시 코딩 규칙 (Karpathy Coding Guidelines)

### 1) Think Before Coding — 코딩 전 생각하기
- 추측하지 말고, 모호한 요구사항이나 불확실한 점을 숨기지 않습니다.
- 구현 전 전제와 트레이드오프를 명확히 드러내고, 여러 해석이 가능할 때는 임의로 선택하지 말고 사용자에게 확인합니다.

### 2) Simplicity First — 단순성 우선
- 현재 요청을 해결하는 데 필요한 최소한의 코드만 작성합니다.
- 요청하지 않은 추상화 계층, 일회성 래퍼, 불필요한 설정 옵션, 미래 시나리오를 대비한 과잉 설계를 추가하지 않습니다.
- "시니어 엔지니어가 보기에 과하게 복잡하지 않은가?"를 기준으로 더 단순한 구조를 유지합니다.

### 3) Surgical Changes — 외과적 변경
- 요청과 직접 관련된 파일과 줄만 수정합니다.
- 기존 코드 스타일(들여쓰기, 네이밍, 한국어/영문 메시지 톤, 컴포넌트 구조)을 그대로 따릅니다.
- 작업과 무관한 인접 코드·주석·포맷팅을 임의로 리팩터링하지 않으며, 자신의 수정으로 생긴 미사용 import/변수만 정리합니다.

### 4) Goal-Driven Execution — 목표 중심 실행 및 검증
- 모든 변경은 검증 가능한 완료 기준(빌드, 타입 검사, API 인증/차단 테스트)으로 전환한 뒤, 실제로 실행해 통과를 확인할 때까지 완료로 간주하지 않습니다.

---

## 8. 작업 완료 검증 하네스 (Verification Harness)

코드 수정 후 아래 Step 1~6 검증을 모두 통과해야 작업 완료로 판단합니다.
- 검증하지 못한 항목은 사유와 함께 보고합니다.
- 설정을 수정하여 코드를 통과시키지 않습니다. 코드를 수정하여 설정을 통과시킵니다.

### Step 1. 경계 위반 점검 (Boundary Check)
프론트엔드에 Supabase 직접 참조가 없는지 확인합니다.
```powershell
Get-ChildItem -Path frontend -Recurse -Include *.ts,*.tsx | Where-Object { $_.FullName -notmatch '\\(node_modules|dist|\.next)\\' } | Select-String -Pattern "supabase\.co|SUPABASE_|@supabase/supabase-js"
```
- **통과 기준**: 출력 없음 (0건).

### Step 2. 미승인 의존성 및 금지 라이브러리 검사
```powershell
Set-Location "frontend"
npm run check:deps
```
- **통과 기준**: `DEPENDENCY_CHECK_OK` 출력 (금지 라이브러리 0건, 미승인 의존성 0건).

### Step 3. ESLint 검사
```powershell
Set-Location "frontend"
npm run lint
```
- **통과 기준**: `eslint . --max-warnings 0`이 종료 코드 `0`으로 통과 (Error 0, Warning 0).

### Step 4. TypeScript 타입 검사 및 Production Build 검사
```powershell
Set-Location "frontend"
npm run build
```
- **통과 기준**: `tsc --noEmit && next build`가 종료 코드 `0`으로 통과.

### Step 5. 백엔드 인증 게이트웨이 및 입출력 흐름 검증
```powershell
# 프로젝트 루트에서 실행합니다.
C:\Users\AMY\anaconda3\envs\venv\python.exe -c "from fastapi.testclient import TestClient; from backend.spokes.Admin.main_backend import main; c = TestClient(main.app); assert c.get('/me').status_code == 401; assert c.post('/login', json={'email': 'bad@example.com', 'password': 'wrong'}).status_code == 401; assert c.post('/admin/users', json={'email': 'new@example.com', 'password': '1234567890'}).status_code == 401; assert c.post('/me/password', json={'password': 'newpass123'}).status_code == 401; assert c.post('/me/profile', json={'nickname': 'name'}).status_code == 401; assert c.get('/team/members').status_code == 401; assert c.get('/admin/addresses').status_code == 401; print('BACKEND_HARNESS_OK')"
```
- **통과 기준**: 미인증 `/me`, 잘못된 Supabase 로그인 시도, 미인증 사용자 생성(`/admin/users`), 미인증 비밀번호 변경(`/me/password`), 미인증 프로필 수정(`/me/profile`), 미인증 팀원 목록 조회(`/team/members`), 미인증 주소록 조회(`/admin/addresses`)가 모두 `401`로 차단되고 `BACKEND_HARNESS_OK`가 출력됨.
- 새로운 Supabase 입출력 엔드포인트를 추가한 경우, **1) 미인증 차단(`401`)**, **2) 잘못된 입력/거부 처리(`400`/`401`)**, **3) 정상 백엔드 경유 입출력(`200`)** 케이스를 검증 스크립트에 추가해 확인합니다.

### Step 6. 기존 기능 및 API 연동 회귀 검사
```powershell
Set-Location "frontend"
npm run start          # 별도 터미널에서 실행 (Step 4 빌드 후)
npm run check:routes
```
- **통과 기준**: 모든 화면 경로(`/`, `/login`, `/admin`, `/chat`, `/titanic`, `/persona`)가 `200`으로 응답하고 `ROUTES_CHECK_OK`가 출력됨.
- 백엔드(`:8080`)를 실행한 상태에서 로그인 → 관리자 화면 → 채팅 → 로그아웃 흐름을 확인합니다. 실행하지 못한 경우 사유와 함께 보고합니다.

---
## 9. 프론트 규칙

- 프론트 빈 화면을 그려달라고 할 때는 진짜 빈 화면이 아닌 왼쪽 상단 홈 버튼 및 기본 네비게이트를 할 수 있도록 구현해줘.