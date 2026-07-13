from __future__ import annotations

from typing import Any

from build123d import BuildPart, BuildSketch, Mode, Plane, Rectangle, extrude

from .context import BuildContext
from .sketch_resolver import resolve_profile_points_from_sketch
from ...sheet_metal.runner_hooks import maybe_export_sheet_metal_artifacts
from ...sheet_metal.fold_solid_builder import build_folded_solid


def sheet_base_flange(operation: dict[str, Any], ctx: BuildContext) -> None:
    sheet = ctx.document.get("sheetMetal") or {}
    thickness = float(sheet.get("thicknessMm", 1.5))
    if "profileRef" in operation:
        points = resolve_profile_points_from_sketch(ctx.document, operation["profileRef"])
        xs = [point[0] for point in points]
        ys = [point[1] for point in points]
        width = max(xs) - min(xs)
        height = max(ys) - min(ys)
    else:
        width = float(operation.get("widthMm", 120))
        height = float(operation.get("heightMm", 80))
    with BuildSketch(Plane.XY) as sketch:
        Rectangle(width, height)
    extrude(to_extrude=sketch.sketch, amount=thickness, mode=Mode.ADD)
    ctx.built_features[operation["id"]] = sketch


def sheet_edge_flange(operation: dict[str, Any], ctx: BuildContext) -> None:
    length = float(operation["lengthMm"])
    sheet = ctx.document.get("sheetMetal") or {}
    thickness = float(sheet.get("thicknessMm", 1.5))
    with BuildSketch(Plane.XY.offset(thickness)) as sketch:
        Rectangle(length, thickness)
    extrude(to_extrude=sketch.sketch, amount=length, mode=Mode.ADD)


def sheet_hem(operation: dict[str, Any], ctx: BuildContext) -> None:
    sheet_edge_flange({**operation, "lengthMm": float(operation.get("radiusMm", 2.0)), "angleDeg": 180}, ctx)


def sheet_bend(operation: dict[str, Any], ctx: BuildContext) -> None:
    ctx.built_features[operation["id"]] = {"angleDeg": float(operation["angleDeg"])}


def sheet_jog(operation: dict[str, Any], ctx: BuildContext) -> None:
    sheet_edge_flange(
        {
            **operation,
            "lengthMm": float(operation.get("heightMm", operation.get("offsetMm", 5.0))),
            "angleDeg": 90,
        },
        ctx,
    )


def sheet_unfold(operation: dict[str, Any], ctx: BuildContext) -> None:
    if ctx.output_dir is not None:
        maybe_export_sheet_metal_artifacts(ctx.document, ctx.output_dir)


def sheet_fold_state(operation: dict[str, Any], ctx: BuildContext) -> None:
    ctx.built_features[operation["id"]] = {"state": operation.get("state", "folded")}


def build_sheet_metal_part(document: dict[str, Any], output_dir) -> None:
    with BuildPart() as part:
        build_folded_solid(document)
    maybe_export_sheet_metal_artifacts(document, output_dir)
