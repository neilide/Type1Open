from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import trimesh

from build123d import (
    BuildPart,
    BuildSketch,
    Circle,
    Compound,
    Location,
    Mode,
    Plane,
    Polygon,
    copy,
    export_step,
    export_stl,
    extrude,
)

from ..polar import BoundingBoxMm, GeometryMetrics, resolve_profile_points


class Build123dBackend:
    name = "build123d"

    def build(self, document: dict[str, Any], output_dir: Path) -> tuple[Any, GeometryMetrics, list[str]]:
        warnings: list[str] = []
        density = document["material"]["densityKgM3"]
        thickness_mm = self._resolve_thickness(document)
        slot_count = self._resolve_slot_count(document)
        stack_operation = self._find_stack_operation(document)

        with BuildPart() as part:
            self._apply_geometry_operations(document, thickness_mm)

        sheet_solid = part.part
        sheet_stl_path = output_dir / "part-sheet.stl"
        export_stl(sheet_solid, str(sheet_stl_path))

        if stack_operation is not None:
            solid = self._apply_lamination_stack(
                sheet_solid,
                stack_operation,
                base_sheet_thickness_mm=thickness_mm,
            )
            stack_sheet_count = len(self._stack_sheet_thicknesses(stack_operation))
        else:
            solid = sheet_solid
            stack_sheet_count = 1

        step_path = output_dir / "part.step"
        stl_path = output_dir / "part.stl"
        export_step(solid, str(step_path))
        export_stl(solid, str(stl_path))

        preview_path = output_dir / "preview.png"
        preview_written = self._write_preview(stl_path, preview_path)
        if not preview_written:
            warnings.append("Preview PNG was not generated; STL export remains available.")

        metrics = self._compute_metrics(
            stl_path,
            density,
            slot_count,
            thickness_mm,
            warnings,
            stack_sheet_count=stack_sheet_count,
        )
        return solid, metrics, warnings

    def _apply_geometry_operations(self, document: dict[str, Any], thickness_mm: float) -> None:
        pattern_targets = {
            operation["targetOpId"]
            for operation in document["operations"]
            if operation["op"] == "circular_pattern"
        }
        for operation in document["operations"]:
            op = operation["op"]
            if op == "lamination_axial_stack":
                continue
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

    @staticmethod
    def _find_stack_operation(document: dict[str, Any]) -> dict[str, Any] | None:
        stack_operations = [
            operation for operation in document["operations"] if operation["op"] == "lamination_axial_stack"
        ]
        if not stack_operations:
            return None
        if len(stack_operations) > 1:
            raise ValueError("Geometry IR must include at most one lamination_axial_stack operation.")
        return stack_operations[0]

    @staticmethod
    def _stack_sheet_thicknesses(operation: dict[str, Any]) -> list[float]:
        layers = operation.get("layers")
        if layers:
            thicknesses: list[float] = []
            for layer in layers:
                count = int(layer["sheetCount"])
                thickness = float(layer["sheetThicknessMm"])
                thicknesses.extend([thickness] * count)
            return thicknesses
        count = int(operation["sheetCount"])
        thickness = float(operation["sheetThicknessMm"])
        return [thickness] * count

    @staticmethod
    def _apply_lamination_stack(
        sheet_solid: Any,
        operation: dict[str, Any],
        *,
        base_sheet_thickness_mm: float,
    ) -> Any:
        sheet_thicknesses = Build123dBackend._stack_sheet_thicknesses(operation)
        if len(sheet_thicknesses) <= 1 and sheet_thicknesses[0] == base_sheet_thickness_mm:
            if len(sheet_thicknesses) == 1:
                return sheet_solid

        mid_plane = bool(operation.get("midPlane", True))
        total_height = sum(sheet_thicknesses)
        z_bottom = -total_height / 2.0 if mid_plane else 0.0
        pieces = []
        z_cursor = z_bottom
        for thickness_mm in sheet_thicknesses:
            z_center = z_cursor + thickness_mm / 2.0
            piece = copy(sheet_solid)
            scale_z = thickness_mm / base_sheet_thickness_mm
            if abs(scale_z - 1.0) > 1e-6:
                piece = piece.scale((1.0, 1.0, scale_z))
            pieces.append(piece.locate(Location((0.0, 0.0, z_center))))
            z_cursor += thickness_mm

        return Compound(children=pieces)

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
        profile = resolve_profile_points(
            {**operation, "centerAngleDeg": 0.0},
            arc_segments=arc_segments,
        )
        base_angle_deg = float(operation.get("centerAngleDeg", 0.0))
        angle_step = full_angle_deg / count if count > 0 else 360.0

        for index in range(count):
            rotation_deg = base_angle_deg + index * angle_step
            rotated = Build123dBackend._rotate_points(profile, rotation_deg)
            with BuildSketch(Plane.XY) as sketch:
                Polygon(*rotated)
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
            scene = mesh.scene()
            png = scene.save_image(resolution=(960, 720), visible=True)
            if png is not None:
                preview_path.write_bytes(png)
                return True
        except Exception:
            pass

        try:
            import matplotlib.pyplot as plt

            mesh = trimesh.load(stl_path, force="mesh")
            if mesh is None:
                return False
            figure, axis = plt.subplots(figsize=(9.6, 7.2), dpi=100)
            axis.set_aspect("equal")
            axis.set_facecolor("#101418")
            figure.patch.set_facecolor("#101418")
            extents = mesh.extents
            diameter = max(float(extents[0]), float(extents[1]))
            axial = float(extents[2])
            if axial > 0 and diameter / axial > 3:
                axis.scatter(mesh.vertices[:, 0], mesh.vertices[:, 2], s=0.05, c="#7ea8d8", alpha=0.35, linewidths=0)
                axis.set_xlabel("X")
                axis.set_ylabel("Z")
            else:
                axis.scatter(mesh.vertices[:, 0], mesh.vertices[:, 1], s=0.05, c="#7ea8d8", alpha=0.35, linewidths=0)
            axis.set_xticks([])
            axis.set_yticks([])
            for spine in axis.spines.values():
                spine.set_visible(False)
            figure.savefig(preview_path, bbox_inches="tight", pad_inches=0.05)
            plt.close(figure)
            return preview_path.exists()
        except Exception:
            return False

    @staticmethod
    def _compute_metrics(
        stl_path: Path,
        density_kg_m3: float,
        slot_count: int | None,
        thickness_mm: float,
        warnings: list[str],
        *,
        stack_sheet_count: int = 1,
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
        single_sheet_mass_kg = mass_kg / stack_sheet_count if stack_sheet_count > 0 else mass_kg

        if slot_count is not None and thickness_mm > 0:
            expected_outer_diameter = max(abs(bbox.x_min), abs(bbox.x_max), abs(bbox.y_min), abs(bbox.y_max)) * 2.0
            if expected_outer_diameter <= 0:
                warnings.append("Bounding box outer diameter could not be inferred for slot sanity check.")

        return GeometryMetrics(
            mass_kg=mass_kg,
            volume_mm3=volume_mm3,
            bounding_box_mm=bbox,
            slot_count=slot_count,
            stack_sheet_count=stack_sheet_count if stack_sheet_count > 1 else None,
            single_sheet_mass_kg=single_sheet_mass_kg if stack_sheet_count > 1 else None,
            warnings=tuple(warnings),
        )
