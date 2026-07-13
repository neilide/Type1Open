#!/usr/bin/env python3
"""Fail if any production source file exceeds the line-count cap."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

DEFAULT_MAX_LINES = 2000
SCAN_ROOTS = ("geometry-kernels/turboforge_geometry", "apps/electron-ui/src")
EXTENSIONS = {".py", ".ts", ".tsx"}
EXCLUDE_PARTS = (
    "node_modules",
    "dist",
    "dist-electron",
    ".venv",
    "__pycache__",
)


def repo_root() -> Path:
    return Path(__file__).resolve().parents[1]


def should_scan(path: Path) -> bool:
    if path.suffix not in EXTENSIONS:
        return False
    return not any(part in EXCLUDE_PARTS for part in path.parts)


def count_lines(path: Path) -> int:
    return len(path.read_text(encoding="utf-8", errors="replace").splitlines())


def scan(max_lines: int) -> list[tuple[int, Path]]:
    root = repo_root()
    violations: list[tuple[int, Path]] = []
    for relative in SCAN_ROOTS:
        base = root / relative
        if not base.exists():
            continue
        for path in base.rglob("*"):
            if not path.is_file() or not should_scan(path):
                continue
            line_count = count_lines(path)
            if line_count > max_lines:
                violations.append((line_count, path))
    violations.sort(key=lambda item: item[0], reverse=True)
    return violations


def main() -> int:
    parser = argparse.ArgumentParser(description="Enforce TurboForge source file line-count cap.")
    parser.add_argument("--max-lines", type=int, default=DEFAULT_MAX_LINES)
    args = parser.parse_args()

    violations = scan(args.max_lines)
    if not violations:
        print(f"Line-count check passed (max {args.max_lines} lines).")
        return 0

    print(f"Line-count check failed (max {args.max_lines} lines):")
    for line_count, path in violations:
        print(f"  {line_count:5d}  {path.relative_to(repo_root())}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
