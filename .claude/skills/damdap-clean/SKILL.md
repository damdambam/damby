---
name: damdap-clean
description: "command to scaffold a hexagonal + clean architecture + DDD package layout into an existing backend feature folder"
argument-hint: "<backend 아래 기능 폴더 경로, 예: backend/spokes/abc>"
disable-model-invocation: true
---

사용자가 미리 만든 `backend/` 아래 기능 폴더에 헥사고날 + 클린 아키텍처 + DDD 구조의 폴더와 파일을 만듭니다. 구조는 `titanic_backend`, `cctv_backend` 등 현재 백엔드의 패턴을 따르며, 생성 코드는 `scripts/scaffold.py`에 있습니다. 이 문서는 실행 절차만 다룹니다.

사용 예: `/damdap-clean backend/spokes/abc`

입력값: `$ARGUMENTS`

## 1. 입력값 확인

- 입력값은 프로젝트 루트 기준 폴더 경로입니다. 없으면 사용자에게 묻습니다.
- 폴더는 사용자가 먼저 만듭니다. 폴더가 없으면 대신 만들지 말고 멈춘 뒤 알립니다.
- 기능 이름은 폴더 이름을 소문자로 바꾸고 끝의 `_backend`를 뗀 값입니다. 예: `abc` → `abc`, `titanic_backend` → `titanic`.

## 2. 스크립트 실행

프로젝트 루트에서 conda `venv` 환경의 Python으로 실행합니다.

```
& "C:\Users\AMY\anaconda3\envs\venv\python.exe" .claude/skills/damdap-clean/scripts/scaffold.py --target "$ARGUMENTS"
```

- 스크립트가 만드는 것 외에 파일을 추가하거나 생성된 파일 내용을 바꾸지 않습니다.
- `ERROR:`가 출력되면 그 내용을 그대로 사용자에게 알리고 멈춥니다.

스크립트가 하는 일:

- 없는 폴더와 파일만 만들고, 이미 있는 파일은 수정하지 않습니다(`SKIPPED`로 표시).
- 대상 아래 모든 폴더와, `backend`부터 대상까지의 상위 폴더에 빈 `__init__.py`를 만듭니다. `data`, `__pycache__` 같은 패키지가 아닌 폴더는 제외합니다.
- 새 파일에는 파일 이름을 파스칼 표기로 바꾼 클래스와 `__init__` 생성자를 넣습니다. 예: `abc_dto.py` → `class AbcDto:`
- 컨트롤러에는 클래스를 두지 않으므로 `*_controller.py`, `*_router.py`는 빈 파일로 만듭니다.

생성 구조 (`{name}` = 기능 이름):

```
{대상 폴더}/
├─ adapter/
│  ├─ inbound/
│  │  ├─ agent/        {name}_agent_controller.py (빈 파일), {name}_agent_presenter.py, {name}_intent_keywords.py
│  │  ├─ api/v1/
│  │  │  ├─ presenter/   {name}_presenter.py
│  │  │  ├─ router/      {name}_router.py (빈 파일)
│  │  │  ├─ schema/      {name}_schema.py
│  │  │  └─ view_model/  {name}_view_model.py
│  │  ├─ grpc/
│  │  └─ websocket/
│  └─ outbound/
│     ├─ mapper/       {name}_mapper.py
│     ├─ orm/          {name}_orm.py
│     └─ repository/   supabase_{name}_repository.py
├─ app/service/
│  ├─ dtos/            {name}_dto.py
│  ├─ ports/input/     {name}_use_case.py
│  ├─ ports/output/    {name}_repository.py
│  └─ use_cases/       {name}_interactor.py
├─ domain/
│  ├─ constants/
│  ├─ entities/        {name}_model.py
│  ├─ strategy/
│  └─ value_objects/   {name}_vo.py
└─ tests/
```

## 3. 검증

생성한 파일이 모두 import되는지 프로젝트 루트에서 확인합니다. `{module}`은 대상 경로의 `/`를 `.`으로 바꾼 값입니다(예: `backend.spokes.abc`). `CLEAN_SCAFFOLD_OK`가 출력되어야 완료입니다.

```
& "C:\Users\AMY\anaconda3\envs\venv\python.exe" -c "import importlib, pkgutil; pkg = importlib.import_module('{module}'); names = [m.name for m in pkgutil.walk_packages(pkg.__path__, pkg.__name__ + '.') if '.tests' not in m.name]; [importlib.import_module(n) for n in names]; print('CLEAN_SCAFFOLD_OK', len(names))"
```

## 4. 결과 보고

생성한 파일(`CREATED`)과 유지한 파일(`SKIPPED`) 수, 검증 결과를 알립니다. `main.py`, 라우터 등록, `damdap-back` 실행 목록은 자동으로 만들지 않으므로 필요한지 사용자에게 확인합니다.
