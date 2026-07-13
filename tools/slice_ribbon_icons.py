"""Slice TFMS ribbon icons from Icons.png (transparent, bottom swatch grid).

Uses auto-detected column centers from the index-number row and fixed row bands
in the bottom 'ICON SWATCH - ALL ICONS (1-83)' strip. Each cell stacks:
  index (top) -> icon cluster (middle) -> label (bottom).
"""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image

REPO = Path(__file__).resolve().parents[1]
SOURCE = REPO / "Icons.png"
OUT_DIR = REPO / "apps/electron-ui/public/modeling-icons"

# Bottom swatch only (below the full-width header line at y~860).
ROW_TOPS = (878, 933, 988)
ROW_H = 55
ICON_BAND = (18, 42)  # within cell: skip index strip + label strip
HALF_W = 24
ICON_OUT = 64
ICON_COUNT = 83

# Index-number scan band (row 1 indices 1-32).
INDEX_SCAN_Y = (884, 912)
INDEX_MIN_PROJ = 3
INDEX_CLUSTER_GAP = 8

NAMES = {
    1: "cat-sketch-session",
    2: "cat-sketch-entities",
    3: "cat-sketch-constrain",
    4: "cat-sketch-modify",
    5: "cat-sketch-reuse",
    6: "cat-sketch-display",
    7: "cat-sketch-diagnose",
    8: "sketch-enter",
    9: "sketch-exit",
    10: "sketch-3d",
    11: "sketch-line",
    12: "sketch-centerline",
    13: "sketch-rectangle",
    14: "sketch-circle",
    15: "sketch-arc",
    16: "sketch-polygon",
    17: "sketch-ellipse",
    18: "sketch-slot",
    19: "sketch-point",
    20: "sketch-text",
    21: "sketch-spline",
    22: "sketch-smart-dimension",
    23: "sketch-relations",
    24: "sketch-fully-define",
    25: "sketch-trim",
    26: "sketch-extend",
    27: "sketch-offset",
    28: "sketch-mirror",
    29: "sketch-pattern-linear",
    30: "sketch-pattern-circular",
    31: "sketch-move",
    32: "sketch-fillet",
    33: "sketch-construction",
    34: "sketch-convert",
    35: "sketch-derived",
    36: "sketch-make-block",
    37: "sketch-insert-block",
    38: "sketch-normal-to",
    39: "sketch-grid",
    40: "sketch-snap",
    41: "sketch-hide",
    42: "sketch-plane-3d",
    43: "sketch-repair",
    44: "sketch-check",
    45: "cat-feature-boss",
    46: "cat-feature-cut",
    47: "cat-feature-modify",
    48: "cat-feature-pattern",
    49: "cat-feature-multibody",
    50: "cat-feature-reference",
    51: "cat-feature-turboforge",
    52: "feature-extrude-boss",
    53: "feature-revolve-boss",
    54: "feature-sweep-boss",
    55: "feature-loft-boss",
    56: "feature-boundary-boss",
    57: "feature-extrude-cut",
    58: "feature-revolve-cut",
    59: "feature-sweep-cut",
    60: "feature-loft-cut",
    61: "feature-simple-hole",
    62: "feature-hole-wizard",
    63: "feature-fillet",
    64: "feature-chamfer",
    65: "feature-shell",
    66: "feature-draft",
    67: "feature-rib",
    68: "feature-wrap",
    69: "feature-linear-pattern",
    70: "feature-circular-pattern",
    71: "feature-mirror",
    72: "feature-combine",
    73: "feature-split",
    74: "feature-move-body",
    75: "feature-datum-plane",
    76: "feature-datum-axis",
    77: "feature-datum-point",
    78: "op-annulus-extrude",
    79: "op-bolt-circle-holes",
    80: "op-helical-groove",
    81: "op-airfoil-stack",
    82: "op-envelope-block",
    83: "op-import-frozen-body",
}


def detect_column_centers(sheet: Image.Image) -> list[int]:
    """Return 32 column center X coordinates from the first index-number row."""
    arr = np.array(sheet)
    y1, y2 = INDEX_SCAN_Y
    band = arr[y1:y2, :, 3] > 40
    proj = band.sum(axis=0)

    cols = [x for x, count in enumerate(proj) if count >= INDEX_MIN_PROJ]
    if not cols:
        raise RuntimeError("Could not find index-number columns in Icons.png")

    clusters: list[tuple[int, int]] = []
    start = prev = cols[0]
    for x in cols[1:]:
        if x - prev > INDEX_CLUSTER_GAP:
            clusters.append((start, prev))
            start = x
        prev = x
    clusters.append((start, prev))

    if len(clusters) != 32:
        raise RuntimeError(
            f"Expected 32 swatch columns, found {len(clusters)}. "
            "Re-export Icons.png or provide per-icon coordinates."
        )

    return [(left + right) // 2 for left, right in clusters]


def cell_origin(index: int, centers: list[int]) -> tuple[int, int]:
    zero = index - 1
    row = zero // 32
    col = zero % 32
    return centers[col], ROW_TOPS[row]


def extract_icon_from_cell(sheet: Image.Image, cx: int, top: int) -> Image.Image:
    """Crop icon art from cell, excluding index row (top) and label row (bottom)."""
    left, right = cx - HALF_W, cx + HALF_W
    cell = sheet.crop((left, top, right, top + ROW_H))
    y0, y1 = ICON_BAND
    inner = cell.crop((0, y0, right - left, y1))
    alpha = inner.split()[3]
    bbox = alpha.getbbox()
    if not bbox:
        return Image.new("RGBA", (ICON_OUT, ICON_OUT), (0, 0, 0, 0))

    icon = inner.crop(bbox)
    iw, ih = icon.size
    side = max(iw, ih, 1)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    ox = (side - iw) // 2
    oy = (side - ih) // 2
    square.paste(icon, (ox, oy), icon)
    return square.resize((ICON_OUT, ICON_OUT), Image.Resampling.LANCZOS)


def main() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Missing source sheet: {SOURCE}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sheet = Image.open(SOURCE).convert("RGBA")
    centers = detect_column_centers(sheet)
    manifest: dict[str, str] = {}

    for index in range(1, ICON_COUNT + 1):
        cx, top = cell_origin(index, centers)
        icon = extract_icon_from_cell(sheet, cx, top)
        slug = NAMES[index]
        filename = f"ribbon-{index:02d}-{slug}.png"
        icon.save(OUT_DIR / filename)
        manifest[slug] = f"/modeling-icons/{filename}"
        manifest[f"index:{index}"] = slug

    meta = {
        "source": SOURCE.name,
        "columnCenters": centers,
        "rowTops": list(ROW_TOPS),
        "rowH": ROW_H,
        "iconBand": list(ICON_BAND),
    }
    (OUT_DIR / "slice-meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Sliced {ICON_COUNT} icons from {SOURCE.name} into {OUT_DIR}")
    print(f"Column centers: {centers[:4]} ... {centers[-2:]}")


if __name__ == "__main__":
    main()
