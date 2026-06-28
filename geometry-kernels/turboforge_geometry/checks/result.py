from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

from .models import GeometryCheckReport


def write_geometry_check_result(path: Path, report: GeometryCheckReport) -> dict:
    payload = {
        "schemaVersion": "1.0",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        **report.as_dict(),
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    return payload
