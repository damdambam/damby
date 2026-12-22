"""헥사고날 + 클린 아키텍처 + DDD 구조를 backend 아래 기능 폴더에 만듭니다.

titanic_backend, cctv_backend 등 현재 백엔드의 구조를 기준으로 합니다.
- 없는 폴더와 파일만 만들고, 이미 있는 파일은 절대 수정하지 않습니다.
- 대상 폴더 아래 모든 폴더(그리고 backend까지의 상위 폴더)에 __init__.py를 만듭니다.
- 새 파일에는 파일 이름을 파스칼 표기로 바꾼 클래스와 __init__ 생성자를 넣습니다.
  컨트롤러(*_controller.py, *_router.py)는 클래스를 두지 않으므로 빈 파일로 만듭니다.

사용법(프로젝트 루트 어디서든): python scaffold.py --target backend/spokes/abc
"""

from __future__ import annotations

import argparse
import ast
import sys
from pathlib import Path

# 대상 폴더 기준으로 만들 패키지 폴더입니다.
LAYOUT: tuple[str, ...] = (
    "adapter/inbound/agent",
    "adapter/inbound/api/v1/presenter",
    "adapter/inbound/api/v1/router",
    "adapter/inbound/api/v1/schema",
    "adapter/inbound/api/v1/view_model",
    "adapter/inbound/grpc",
    "adapter/inbound/websocket",
    "adapter/outbound/mapper",
    "adapter/outbound/orm",
    "adapter/outbound/repository",
    "app/service/dtos",
    "app/service/ports/input",
    "app/service/ports/output",
    "app/service/use_cases",
    "domain/constants",
    "domain/entities",
    "domain/strategy",
    "domain/value_objects",
    "tests",
)

# 대상 폴더 기준으로 만들 파일입니다. {name}은 기능 이름(snake_case)으로 바뀝니다.
FILES: tuple[str, ...] = (
    "adapter/inbound/agent/{name}_agent_controller.py",
    "adapter/inbound/agent/{name}_agent_presenter.py",
    "adapter/inbound/agent/{name}_intent_keywords.py",
    "adapter/inbound/api/v1/presenter/{name}_presenter.py",
    "adapter/inbound/api/v1/router/{name}_router.py",
    "adapter/inbound/api/v1/schema/{name}_schema.py",
    "adapter/inbound/api/v1/view_model/{name}_view_model.py",
    "adapter/outbound/mapper/{name}_mapper.py",
    "adapter/outbound/orm/{name}_orm.py",
    "adapter/outbound/repository/supabase_{name}_repository.py",
    "app/service/dtos/{name}_dto.py",
    "app/service/ports/input/{name}_use_case.py",
    "app/service/ports/output/{name}_repository.py",
    "app/service/use_cases/{name}_interactor.py",
    "domain/entities/{name}_model.py",
    "domain/value_objects/{name}_vo.py",
)

# 클래스를 두지 않는 컨트롤러 파일입니다.
EMPTY_SUFFIXES = ("_controller.py", "_router.py")
# 패키지가 아닌 폴더는 __init__.py를 만들지 않습니다.
NON_PACKAGE_DIRS = {"__pycache__", ".pytest_cache", ".venv", "venv", "node_modules", ".git", "data"}


def is_link(path: Path) -> bool:
    """심볼릭 링크와 Windows 정션은 프로젝트 밖에 쓰지 않도록 거부합니다."""
    is_junction = getattr(path, "is_junction", None)
    return path.is_symlink() or bool(is_junction and is_junction())


def project_root() -> Path:
    """이 스크립트에서 위로 올라가며 .git이 있는 폴더를 찾습니다."""
    for candidate in Path(__file__).resolve().parents:
        if (candidate / ".git").exists():
            return candidate
    raise ValueError("프로젝트 루트(.git)를 찾지 못했습니다. --root로 지정해 주세요.")


def resolve_target(root: Path, target: str) -> Path:
    """사용자가 미리 만든 backend 아래 폴더만 대상으로 받습니다."""
    relative = Path(target.strip().strip("\"'").replace("\\", "/"))
    path = relative if relative.is_absolute() else root / relative
    if not path.is_dir():
        raise ValueError(f"대상 폴더가 없습니다: {target} (폴더를 먼저 만든 뒤 실행해 주세요)")
    resolved = path.resolve(strict=True)
    backend = (root / "backend").resolve()
    if is_link(path) or not resolved.is_relative_to(backend) or resolved == backend:
        raise ValueError(f"대상은 backend 폴더 아래의 실제 폴더여야 합니다: {target}")
    return resolved


def feature_name(target: Path) -> str:
    """폴더 이름에서 기능 이름을 만듭니다. 예: titanic_backend -> titanic, Admin -> admin"""
    name = target.name.lower().removesuffix("_backend")
    if not name.isidentifier() or not name[0].isalpha():
        raise ValueError(f"폴더 이름은 영문 snake_case여야 합니다: {target.name}")
    return name


def class_source(path: Path) -> str:
    if path.name.endswith(EMPTY_SUFFIXES):
        return ""
    class_name = "".join(word.capitalize() for word in path.stem.split("_") if word)
    return f"class {class_name}:\n    def __init__(self):\n        pass\n"


def package_dirs(root: Path, target: Path) -> list[Path]:
    """backend부터 대상까지의 상위 폴더, 대상 아래 기존 폴더, 새로 만들 폴더를 위에서부터 나열합니다."""
    backend = (root / "backend").resolve()
    directories = [target, *[parent for parent in target.parents if parent.is_relative_to(backend)]]
    directories.reverse()
    for relative in LAYOUT:
        current = target
        for part in Path(relative).parts:
            current = current / part
            directories.append(current)
    directories += [
        path
        for path in sorted(target.rglob("*"))
        if path.is_dir() and not NON_PACKAGE_DIRS.intersection(path.relative_to(target).parts)
    ]
    return list(dict.fromkeys(directories))


def scaffold(root: Path, target: Path) -> tuple[list[Path], list[Path]]:
    name = feature_name(target)
    directories = package_dirs(root, target)
    plan: dict[Path, str] = {directory / "__init__.py": "" for directory in directories}
    for template in FILES:
        path = target / template.format(name=name)
        plan[path] = class_source(path)

    # 파일 시스템을 건드리기 전에 전부 검사합니다.
    for directory in directories:
        if is_link(directory) or (directory.exists() and not directory.is_dir()):
            raise ValueError(f"폴더 자리에 다른 것이 있습니다: {directory}")
    for path, source in plan.items():
        if is_link(path) or (path.exists() and not path.is_file()):
            raise ValueError(f"파일 자리에 다른 것이 있습니다: {path}")
        ast.parse(source, filename=str(path))

    created: list[Path] = []
    skipped: list[Path] = []
    for directory in directories:
        directory.mkdir(exist_ok=True)
    for path, source in plan.items():
        try:
            # "x" 모드는 같은 이름이 있으면 실패하므로 기존 파일을 덮어쓰지 않습니다.
            with path.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(source)
            created.append(path)
        except FileExistsError:
            skipped.append(path)
    return created, skipped


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target", required=True, help="backend 아래 기능 폴더 (프로젝트 루트 기준 경로)")
    parser.add_argument("--root", type=Path, help="프로젝트 루트 (테스트용, 생략하면 .git 위치)")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        root = (args.root if args.root is not None else project_root()).resolve(strict=True)
        target = resolve_target(root, args.target)
        created, skipped = scaffold(root, target)
    except (ValueError, OSError, SyntaxError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1

    print(f"Target: {target.relative_to(root).as_posix()} (name: {feature_name(target)})")
    for path in created:
        kind = "__init__" if path.name == "__init__.py" else ("empty" if not path.stat().st_size else "class")
        print(f"CREATED  {path.relative_to(root).as_posix()} [{kind}]")
    for path in skipped:
        if path.name != "__init__.py":
            print(f"SKIPPED  {path.relative_to(root).as_posix()} (기존 파일 유지)")
    print(f"Done: {len(created)} created, {len(skipped)} preserved.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
