---
name: damdap-mvc
description: "command to scaffold a Python FastAPI MVC backend folder (backend/{name}_backend)"
argument-hint: "<name> [port]"
disable-model-invocation: true
---

Python FastAPI 기반 MVC 백엔드를 프로젝트 루트의 `backend/` 아래 하위 폴더 `backend/{name}_backend/`로 생성합니다. 코드는 `Templates/`의 템플릿에 있고, 이 문서는 실행 절차만 다룹니다.

사용 예: `/damdap-mvc cctv 8082`

입력값: `$ARGUMENTS`

## 1. 입력값 확인

- 첫 번째 값은 이름입니다. 끝에 `_backend`가 붙어 있으면 떼고 사용합니다. 이름이 없으면 사용자에게 묻습니다.
- 이름은 영어로만 짓고, 아래 세 가지로 변환합니다.

| 자리표시자 | 형식 | 예 (`cctv`) | 예 (`bike share`) |
|---|---|---|---|
| `{{snake_name}}` | snake_case | `cctv` | `bike_share` |
| `{{kebab_name}}` | kebab-case | `cctv` | `bike-share` |
| `{{PascalName}}` | PascalCase | `Cctv` | `BikeShare` |

- 두 번째 값은 `{{port}}`입니다. 없으면 `backend/*_backend/` 폴더의 Python 코드와 `damdap-back` 스킬에서 사용 중인 포트를 찾아, 가장 큰 번호 + 1을 사용합니다.
- `backend/{{snake_name}}_backend/`가 이미 있으면 덮어쓰지 말고 멈춘 뒤 사용자에게 알립니다.

## 2. 템플릿으로 파일 생성

이 스킬 폴더의 `Templates/`에 있는 템플릿을 읽고, 자리표시자만 바꿔 `backend/{{snake_name}}_backend/` 아래에 생성합니다. `backend/` 바로 아래나 프로젝트 루트에는 파일을 만들지 않습니다.

| 템플릿 | 생성 파일 | 역할 |
|---|---|---|
| `Templates/model.tmpl` | `models/{{snake_name}}_model.py` | Pydantic 데이터 모델 |
| `Templates/service.tmpl` | `services/{{snake_name}}_service.py` | 데이터 조회·가공, 비즈니스 로직 |
| `Templates/controller.tmpl` | `controllers/{{snake_name}}_controller.py` | 요청 수신, Service 호출, 응답 반환 |
| `Templates/main.tmpl` | `main.py` | 앱 생성, 라우터 등록, 서버 실행 |
| `Templates/requirements.tmpl` | `requirements.txt` | 의존성 목록 |

- 템플릿의 코드를 그대로 사용합니다. 자리표시자 외의 내용을 바꾸거나, 표에 없는 파일·기능을 추가하지 않습니다.
- 템플릿이 하나라도 없으면 코드를 추측해서 만들지 말고 멈춘 뒤 사용자에게 알립니다.
- 생성한 파일에 `{{`가 남아 있지 않은지 확인합니다.
- 화면(page)은 `frontend/`가 담당하므로 생성하지 않습니다.

## 3. 검증

생성한 코드는 `backend.{{snake_name}}_backend...` 경로로 import하므로 프로젝트 루트에서 실행합니다. `MVC_HARNESS_OK`가 출력되어야 완료입니다. 실패하면 원인을 사용자에게 알리고, 템플릿 문제라면 템플릿 수정을 제안합니다.

```powershell
C:\Users\AMY\anaconda3\envs\venv\python.exe -c "from fastapi.testclient import TestClient; from backend.{{snake_name}}_backend.main import app; c = TestClient(app); assert c.get('/health').status_code == 200; s = c.get('/{{kebab_name}}'); assert s.status_code == 200; r = c.post('/{{kebab_name}}/increment', json=s.json()); assert r.status_code == 200 and r.json()['count'] == 1; assert c.post('/{{kebab_name}}/increment', json={'count': 'x'}).status_code == 422; print('MVC_HARNESS_OK')"
```

## 4. 결과 보고

생성한 파일 목록과 검증 결과를 알리고, 프로젝트 루트 기준 실행 명령과 접속 주소를 일반 텍스트로 출력합니다. 서버는 사용자가 요청할 때만 띄웁니다.

```
C:\Users\AMY\anaconda3\envs\venv\python.exe -m backend.{{snake_name}}_backend.main
```

```
http://127.0.0.1:{{port}}/docs
```

`damdap-back` 스킬과 `frontend/lib/api.ts`에는 자동으로 등록하지 않습니다. 연결이 필요한지 사용자에게 확인합니다.
