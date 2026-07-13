#!/usr/bin/env python3
"""Persistent geometry kernel worker — warm imports, no per-build cold start."""

from __future__ import annotations

import json
import os
import sys
import traceback
from pathlib import Path

# Warm-import heavy modules once at worker startup.
from turboforge_geometry.runner import run_geometry_ir  # noqa: E402


def _respond(payload: dict[str, object]) -> None:
    sys.stdout.write(json.dumps(payload) + "\n")
    sys.stdout.flush()


def main() -> int:
    _respond({"ready": True})
    for raw in sys.stdin:
        line = raw.strip()
        if not line:
            continue
        try:
            request = json.loads(line)
        except json.JSONDecodeError as exc:
            _respond({"ok": False, "error": f"Invalid JSON request: {exc}"})
            continue

        command = request.get("cmd")
        if command == "shutdown":
            break
        if command != "build":
            _respond({"ok": False, "error": f"Unknown command: {command!r}"})
            continue

        try:
            geometry_ir = Path(str(request["geometryIr"]))
            output_dir = Path(str(request["outputDir"]))
            profile = str(request.get("profile") or "full")
            os.environ["TURBOFORGE_BUILD_PROFILE"] = profile
            backend = request.get("backend")
            result = run_geometry_ir(
                geometry_ir,
                output_dir,
                backend_name=str(backend) if backend else None,
            )
            _respond({"ok": True, "result": result})
        except Exception as exc:
            _respond({"ok": False, "error": str(exc), "traceback": traceback.format_exc()})

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
