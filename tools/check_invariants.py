#!/usr/bin/env python3
"""TurboForge invariant preflight — run before analysis, calc, or CAD work.

Usage (repository root):
    python tools/check_invariants.py
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
CALC_ROOT = REPO_ROOT / "project/current/calculations/compressor"
if str(CALC_ROOT) not in sys.path:
    sys.path.insert(0, str(CALC_ROOT))

from turboforge_invariants import run_preflight  # noqa: E402


def main() -> int:
    return run_preflight(verbose=True)


if __name__ == "__main__":
    raise SystemExit(main())
