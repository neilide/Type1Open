from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import trimesh

from build123d import (
    BuildPart,
    BuildSketch,
    Circle,
    Mode,
    Plane,
    Polygon,
    export_step,
    export_stl,
    extrude,
)

from ..polar import BoundingBoxMm, GeometryMetrics, tessellate_segments


class Build123dBackend:
    name = "build123d"

    def build(self, document: dict[str, Any], output_dir: Path) -> tuple[Any, list[str]]:
        warnings: list[str] = []
        density = document["material"]["densityKgM3"]
        thickness_mm = self._resolve_thickness(document)
        slot_count = self._resolve_slot_count(document)

        with BuildPart() as part:
            pattern_targets = {
                operation["targetOpId"]
                for operation in document["operations"]
                if operation["op"] == "circular_pattern"
            }
            for operation in document["operations"]:
                op = operation["op"]
                if op == "annulus_extrude":
                    self._annulus_extrude(operation, thickness_mm)
                elif op == "polar_profile_cut":
                    if operation["id"] in pattern_targets:
                        continue
                    self._polar_profile_cut(operation, thickness_mm, count=1)
                elif op == "circular_pattern":
                    target = self._find_operation(document, operation["targetOpId"])
                    if target["op"] != "polar_profile_cut":
                        raise ValueError("circular_pattern target must be polar_profile_cut.")
                    self._polar_profile_cut(
                        target,
                        thickness_mm,
                        count=operation["count"],
                        full_angle_deg=operation["fullAngleDeg"],
                    )
                else:
                    raise ValueError(f"Unsupported operation: {op}")

        solid = part.part
        step_path = output_dir / "part.step"
        stl_path = output_dir / "part.stl"
        export_step(solid, str(step_path))
        export_stl(solid, str(stl_path))

        preview_path = output_dir / "preview.png"
        preview_written = self._write_preview(stl_path, preview_path)
        if not preview_written:
            warnings.append("Preview PNG was not generated; STL export remains available.")

        metrics = self._compute_metrics(stl_path, density, slot_count, thickness_mm, warnings)
        return solid, metrics, warnings

    @staticmethod
    def _resolve_thickness(document: dict[str, Any]) -> float:
        for operation in document["operations"]:
            if operation["op"] == "annulus_extrude":
                return float(operation["thicknessMm"])
        raise ValueError("Geometry IR must include annulus_extrude to determine thickness.")

    @staticmethod
    def _resolve_slot_count(document: dict[str, Any]) -> int | None:
        hints = document.get("validationHints") or {}
        if "expectedSlotCount" in hints:
            return int(hints["expectedSlotCount"])
        for operation in document["operations"]:
            if operation["op"] == "circular_pattern":
                return int(operation["count"])
        return None

    @staticmethod
    def _find_operation(document: dict[str, Any], op_id: str) -> dict[str, Any]:
        for operation in document["operations"]:
            if operation.get("id") == op_id:
                return operation
        raise ValueError(f"Operation id '{op_id}' was not found.")

    @staticmethod
    def _annulus_extrude(operation: dict[str, Any], thickness_mm: float) -> None:
        inner_radius = float(operation["innerRadiusMm"])
        outer_radius = float(operation["outerRadiusMm"])
        if outer_radius <= inner_radius:
            raise ValueError("annulus_extrude outerRadiusMm must exceed innerRadiusMm.")

        with BuildSketch(Plane.XY) as sketch:
            Circle(outer_radius)
            Circle(inner_radius, mode=Mode.SUBTRACT)

        if operation.get("midPlane", True):
            extrude(to_extrude=sketch.sketch, amount=thickness_mm / 2.0, both=True)
        else:
            extrude(to_extrude=sketch.sketch, amount=thickness_mm)

    @staticmethod
    def _polar_profile_cut(
        operation: dict[str, Any],
        thickness_mm: float,
        *,
        count: int,
        full_angle_deg: float = 360.0,
    ) -> None:
        arc_segments = int(operation.get("arcSegments", 8))
        profile = tessellate_segments(
            operation["segments"],
            float(operation["centerAngleDeg"]),
            arc_segments=arc_segments,
        )
        angle_step = full_angle_deg / count if count > 0 else 360.0

        for index in range(count):
            rotation_deg = index * angle_step
            rotated = Build123dBackend._rotate_points(profile, rotation_deg)
            with BuildSketch(Plane.XY) as sketch:
                Polygon(*rotated[:-1])
            if operation.get("throughAll", True):
                extrude(
                    to_extrude=sketch.sketch,
                    amount=thickness_mm * 1.05,
                    both=True,
                    mode=Mode.SUBTRACT,
                )
            else:
                extrude(to_extrude=sketch.sketch, amount=thickness_mm, mode=Mode.SUBTRACT)

    @staticmethod
    def _rotate_points(points: list[tuple[float, float]], angle_deg: float) -> list[tuple[float, float]]:
        angle_rad = math.radians(angle_deg)
        sin_a = math.sin(angle_rad)
        cos_a = math.cos(angle_rad)
        rotated: list[tuple[float, float]] = []
        for x, y in points:
            rotated.append((x * cos_a - y * sin_a, x * sin_a + y * cos_a))
        return rotated

    @staticmethod
    def _write_preview(stl_path: Path, preview_path: Path) -> bool:
        try:
            mesh = trimesh.load(stl_path, force="mesh")
            if mesh is None:
                return False
            png = mesh.scene().save_image(resolution=(960, 720), visible=True)
            if png is None:
                return False
            preview_path.write_bytes(png)
            return True
        except Exception:
            return False

    @staticmethod
    def _compute_metrics(
        stl_path: Path,
        density_kg_m3: float,
        slot_count: int | None,
        thickness_mm: float,
        warnings: list[str],
    ) -> GeometryMetrics:
        mesh = trimesh.load(stl_path, force="mesh")
        if mesh is None:
            raise RuntimeError("STL mesh could not be loaded for metrics.")

        bounds = mesh.bounds
        bbox = BoundingBoxMm(
            x_min=float(bounds[0][0]),
            x_max=float(bounds[1][0]),
            y_min=float(bounds[0][1]),
            y_max=float(bounds[1][1]),
            z_min=float(bounds[0][2]),
            z_max=float(bounds[1][2]),
        )
        volume_mm3 = float(abs(mesh.volume))
        mass_kg = volume_mm3 * 1e-9 * density_kg_m3

        if slot_count is not None and thickness_mm > 0:
            expected_outer_diameter = max(abs(bbox.x_min), abs(bbox.x_max), abs(bbox.y_min), abs(bbox.y_max)) * 2.0
            if expected_outer_diameter <= 0:
                warnings.append("Bounding box outer diameter could not be inferred for slot sanity check.")

        return GeometryMetrics(
            mass_kg=mass_kg,
            volume_mm3=volume_mm3,
            bounding_box_mm=bbox,
            slot_count=slot_count,
            warnings=tuple(warnings),
        )
