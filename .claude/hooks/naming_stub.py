"""naming-convention.md 규칙: backend/ 아래 빈 .py 파일을 파스칼 표기 클래스 스텁으로 채운다.

*_controller.py, *_router.py, __init__.py, main.py는 제외한다.
Claude Code 훅(UserPromptSubmit, SessionStart)에서 실행된다.
"""

import json
import os
import sys
from pathlib import Path

ROOT = Path(os.environ.get("CLAUDE_PROJECT_DIR", Path(__file__).resolve().parents[2]))
SKIP_DIRS = {"__pycache__", ".venv", "venv", "node_modules", ".git"}
SKIP_NAMES = {"__init__.py", "main.py"}

filled = []
for path in (ROOT / "backend").rglob("*.py"):
    if SKIP_DIRS & set(path.parts) or path.name in SKIP_NAMES or path.name.endswith(("_controller.py", "_router.py")):
        continue
    if path.stat().st_size or not path.stem.isidentifier():
        continue
    class_name = "".join(word.capitalize() for word in path.stem.split("_") if word)
    path.write_text(f"class {class_name}:\n    def __init__(self):\n        pass\n", encoding="utf-8")
    filled.append(f"{path.relative_to(ROOT).as_posix()} -> {class_name}")

if filled:
    try:
        event = json.load(sys.stdin).get("hook_event_name", "UserPromptSubmit")
    except (json.JSONDecodeError, AttributeError):
        event = "UserPromptSubmit"
    message = "naming-convention 규칙으로 빈 파일을 채웠습니다: " + ", ".join(filled)
    sys.stdout.reconfigure(encoding="utf-8")  # Windows 기본 코드페이지(cp949)로 출력하면 한글이 깨진다.
    print(json.dumps(
        {"systemMessage": message, "hookSpecificOutput": {"hookEventName": event, "additionalContext": message}},
        ensure_ascii=False,
    ))
