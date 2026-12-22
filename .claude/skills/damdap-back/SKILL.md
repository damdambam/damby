---
name: damdap-back
description: "command to start all backends (main :8080, titanic :8081, cctv :8082, chat :8083, persona :8084)"
disable-model-invocation: true
---

모든 백엔드를 conda `venv` 환경의 Python으로 실행합니다. 백엔드 코드가 `backend.`으로 시작하는 경로로 import하므로, 모든 명령은 프로젝트 루트에서 실행합니다.

```
$py = "C:\Users\AMY\anaconda3\envs\venv\python.exe"
```

| 백엔드 | 폴더 | 포트 | 추가 옵션 |
|---|---|---|---|
| 메인 | `backend/spokes/Admin/main_backend` | 8080 | `--env-file backend/spokes/Admin/main_backend/.env` |
| 타이타닉 | `backend/spokes/Workspace/titanic_backend` | 8081 | 없음 (`.env` 사용 안 함) |
| CCTV | `backend/spokes/Workspace/cctv_backend` | 8082 | 없음 (`.env` 사용 안 함) |
| Chat | `backend/spokes/Workspace/chat_backend` | 8083 | 없음 |
| 페르소나 | `backend/spokes/Guest/persona_backend` | 8084 | 없음 |

메인 서버는 `backend/shared/auth`, `backend/spokes/Admin/admin_backend`, `backend/spokes/Workspace/chat_backend`(이전 완료 전까지 임시), `backend/spokes/Launcher/feature`를 함께 실행합니다.

## 1. 의존성 설치 (백엔드마다)

```
& $py -m pip install -r backend/spokes/Admin/main_backend/requirements.txt
& $py -m pip install -r backend/spokes/Workspace/titanic_backend/requirements.txt
& $py -m pip install -r backend/spokes/Workspace/cctv_backend/requirements.txt
& $py -m pip install -r backend/spokes/Workspace/chat_backend/requirements.txt
& $py -m pip install -r backend/spokes/Guest/persona_backend/requirements.txt
```

## 2. 서버 실행 (각각 별도 백그라운드 프로세스)

실행 전 포트가 이미 사용 중이면 그 서버는 이미 떠 있는 것이므로 다시 띄우지 않습니다.

```
& $py -m uvicorn backend.spokes.Admin.main_backend.main:app --host 127.0.0.1 --port 8080 --reload --reload-dir backend --env-file backend/spokes/Admin/main_backend/.env
```

```
& $py -m uvicorn backend.spokes.Workspace.titanic_backend.main:app --host 127.0.0.1 --port 8081 --reload --reload-dir backend/spokes/Workspace/titanic_backend
```

```
& $py -m uvicorn backend.spokes.Workspace.cctv_backend.main:app --host 127.0.0.1 --port 8082 --reload --reload-dir backend/spokes/Workspace/cctv_backend
```

```
& $py -m uvicorn backend.spokes.Workspace.chat_backend.main:app --host 127.0.0.1 --port 8083 --reload --reload-dir backend/spokes/Workspace/chat_backend
```

```
& $py -m uvicorn backend.spokes.Guest.persona_backend.main:app --host 127.0.0.1 --port 8084 --reload --reload-dir backend/spokes/Guest/persona_backend
```

## 3. 확인 및 주소 출력

모든 서버가 `/docs`에 `200`으로 응답하면, 마지막 답변에 접속 주소를 일반 텍스트 URL로 출력합니다(Ctrl+클릭 → Chrome).

```
http://127.0.0.1:8080/docs
http://127.0.0.1:8081/docs
http://127.0.0.1:8082/docs
http://127.0.0.1:8083/docs
http://127.0.0.1:8084/docs
```
