from __future__ import annotations

import json
import math
import os
import time
from pathlib import Path
from typing import Any

import trimesh

from build123d import (
    BuildPart,
    Compound,
    Location,
    copy,
    export_step,
    export_stl,
)

from ..brep_viewport_mesh import ViewportMeshExport, export_viewport_gltf
from ..connections.extract import extract_connections
from ..plugins.ops.context import BuildContext
from ..plugins.ops import get_handler
from ..polar import BoundingBoxMm, GeometryMetrics


class Build123dBackend:
    name = "build123d"

    @staticmethod
    def _build_profile() -> str:
        return os.environ.get("TURBOFORGE_BUILD_PROFILE", "full")

    @staticmethod
    def _studio_profile() -> bool:
        return Build123dBackend._build_profile() == "studio"

    def build(
        self, document: dict[str, Any], output_dir: Path
    ) -> tuple[Any, GeometryMetrics, list[str], ViewportMeshExport | None]:
        warnings: list[str] = []
        studio = self._studio_profile()
        density = float((document.get("material") or {}).get("densityKgM3", 7850.0))
        thickness_mm = self._resolve_thickness(document)
        slot_count = self._resolve_slot_count(document)
        stack_operation = self._find_stack_operation(document)

        ctx = BuildContext(
            document=document,
            thickness_mm=thickness_mm,
            output_dir=output_dir,
            pattern_targets={
                operation["targetOpId"]
                for operation in document.get("operations") or []
                if operation.get("op") == "circular_pattern"
            },
        )

        with BuildPart() as part:
            self._apply_geometry_operations(ctx)

        sheet_solid = part.part
        sheet_stl_path = output_dir / "part-sheet.stl"
        if not studio:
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
        gltf_path = output_dir / "part.gltf"
        if not studio:
            export_step(solid, str(step_path))
        export_stl(solid, str(stl_path))
        tessellate_started = time.perf_counter()
        viewport_export = self._export_gltf(
            solid,
            stl_path,
            gltf_path,
            warnings,
            linear_deflection=1.0 if studio else 0.25,
            angular_deflection=0.35 if studio else 0.12,
        )
        phase_timings = {"tessellate": (time.perf_counter() - tessellate_started) * 1000.0}
        (output_dir / "kernel_phase_timings.json").write_text(
            json.dumps(phase_timings, indent=2),
            encoding="utf-8",
        )

        preview_path = output_dir / "preview.png"
        if not studio:
            preview_written = self._write_preview(stl_path, preview_path)
            if not preview_written:
                warnings.append("Preview PNG was not generated; STL export remains available.")

        if not studio:
            extract_connections(document, output_dir)

        if not studio:
            from ..sheet_metal.runner_hooks import maybe_export_sheet_metal_artifacts

            maybe_export_sheet_metal_artifacts(document, output_dir)

        metrics = self._compute_metrics(
            stl_path,
            density,
            slot_count,
            thickness_mm,
            warnings,
            stack_sheet_count=stack_sheet_count,
        )
        return solid, metrics, warnings, viewport_export

    def _apply_geometry_operations(self, ctx: BuildContext) -> None:
        for operation in ctx.operations:
            op = operation.get("op")
            if op == "lamination_axial_stack":
                continue
            if operation.get("suppressed"):
                continue
            if op == "polar_profile_cut" and operation["id"] in ctx.pattern_targets:
                continue
            handler = get_handler(str(op))
            if handler is None:
                raise ValueError(f"Unsupported operation: {op}")
            handler(operation, ctx)

    @staticmethod
    def _export_gltf(
        solid: Any,
        stl_path: Path,
        gltf_path: Path,
        warnings: list[str],
        *,
        linear_deflection: float = 0.25,
        angular_deflection: float = 0.12,
    ) -> ViewportMeshExport | None:
        try:
            return export_viewport_gltf(
                solid,
                gltf_path,
                linear_deflection=linear_deflection,
                angular_deflection=angular_deflection,
            )
        except Exception as exc:
            warnings.append(f"BRep glTF export failed; falling back to STL mesh: {exc}")
            try:
                mesh = trimesh.load(stl_path, force="mesh")
                if mesh is not None:
                    mesh.export(gltf_path)
            except Exception as fallback_exc:
                warnings.append(f"glTF export failed: {fallback_exc}")
        return None

    @staticmethod
    def _find_stack_operation(document: dict[str, Any]) -> dict[str, Any] | None:
        stack_operations = [
            operation for operation in document.get("operations") or [] if operation.get("op") == "lamination_axial_stack"
        ]
        if not stack_operations:
            return None
        if len(stack_operations) > 1:
            raise ValueError("Part IR must include at most one lamination_axial_stack operation.")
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
        sheet = document.get("sheetMetal") or {}
        if sheet.get("thicknessMm") is not None:
            return float(sheet["thicknessMm"])
        for operation in document.get("operations") or []:
            if operation.get("op") == "annulus_extrude":
                return float(operation["thicknessMm"])
            if operation.get("op") == "sketch_extrude":
                return float(operation.get("depthMm", 10))
            if operation.get("op") == "envelope_block":
                return float(operation["sizeMm"][2])
            if operation.get("op") == "sketch_revolve":
                profile_ref = operation.get("profileRef")
                for sketch in document.get("sketches") or []:
                    if sketch.get("id") != profile_ref:
                        continue
                    for entity in sketch.get("entities") or []:
                        if entity.get("kind") == "rectangle":
                            return float(entity.get("heightMm", 10))
                return 10.0
        raise ValueError("Part IR must include a thickness-defining operation.")

    @staticmethod
    def _resolve_slot_count(document: dict[str, Any]) -> int | None:
        hints = document.get("validationHints") or {}
        if "expectedSlotCount" in hints:
            return int(hints["expectedSlotCount"])
        for operation in document.get("operations") or []:
            if operation.get("op") == "circular_pattern":
                return int(operation["count"])
        return None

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
