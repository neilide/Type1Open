from __future__ import annotations

import json
from pathlib import Path
from typing import Any


def export_flat_pattern_json(pattern: dict[str, Any], output_dir: Path) -> Path:
    path = output_dir / "flat_pattern.json"
    path.write_text(json.dumps(pattern, indent=2), encoding="utf-8")
    return path


def export_flat_pattern_dxf(pattern: dict[str, Any], output_dir: Path) -> Path:
    outline = pattern.get("outline") or []
    lines = ["0", "SECTION", "2", "ENTITIES"]
    for index in range(len(outline) - 1):
        start = outline[index]
        end = outline[index + 1]
        lines.extend(
            [
                "0",
                "LINE",
                "8",
                "OUTLINE",
                "10",
                str(start[0]),
                "20",
                str(start[1]),
                "11",
                str(end[0]),
                "21",
                str(end[1]),
            ]
        )
    lines.extend(["0", "ENDSEC", "0", "EOF"])
    path = output_dir / "flat_pattern.dxf"
    path.write_text("\n".join(lines), encoding="utf-8")
    return path


def export_flat_pattern_svg(pattern: dict[str, Any], output_dir: Path) -> Path:
    outline = pattern.get("outline") or []
    if not outline:
        svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>'
    else:
        xs = [point[0] for point in outline]
        ys = [point[1] for point in outline]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        width = max(max_x - min_x, 1.0)
        height = max(max_y - min_y, 1.0)
        points = " ".join(f"{point[0]},{point[1]}" for point in outline)
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{min_x - 5} {min_y - 5} {width + 10} {height + 10}">'
            f'<polyline fill="none" stroke="#2f6fab" stroke-width="1.5" points="{points}" />'
            "</svg>"
        )
    path = output_dir / "flat_pattern.svg"
    path.write_text(svg, encoding="utf-8")
    return path
