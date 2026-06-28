from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any


def polar_xy(angle_deg: float, radius_mm: float) -> tuple[float, float]:
    angle_rad = math.radians(angle_deg)
    return radius_mm * math.sin(angle_rad), radius_mm * math.cos(angle_rad)


def tessellate_segments(
    segments: list[dict[str, Any]],
    center_angle_deg: float,
    arc_segments: int = 8,
) -> list[tuple[float, float]]:
    points: list[tuple[float, float]] = []

    def append(angle_deg: float, radius_mm: float) -> None:
        x, y = polar_xy(center_angle_deg + angle_deg, radius_mm)
        if points and abs(points[-1][0] - x) < 1e-9 and abs(points[-1][1] - y) < 1e-9:
            return
        points.append((x, y))

    for segment in segments:
        kind = segment["kind"]
        if kind == "radial_line":
            append(segment["angleDeg"], segment["startRadiusMm"])
            append(segment["angleDeg"], segment["endRadiusMm"])
        elif kind in ("concentric_arc", "polar_fillet_arc"):
            start = segment["startAngleDeg"]
            end = segment["endAngleDeg"]
            radius_mm = segment["radiusMm"]
            delta = end - start
            while delta <= -180.0:
                delta += 360.0
            while delta > 180.0:
                delta -= 360.0
            steps = max(2, arc_segments)
            for index in range(steps + 1):
                angle = start + delta * index / steps
                append(angle, radius_mm)
        elif kind == "polar_chord":
            steps = max(1, int(segment.get("tessellationSteps", 4)))
            start_angle = float(segment["startAngleDeg"])
            start_radius = float(segment["startRadiusMm"])
            end_angle = float(segment["endAngleDeg"])
            end_radius = float(segment["endRadiusMm"])
            start_x, start_y = polar_xy(center_angle_deg + start_angle, start_radius)
            end_x, end_y = polar_xy(center_angle_deg + end_angle, end_radius)
            for index in range(steps + 1):
                t = index / steps
                x = start_x + (end_x - start_x) * t
                y = start_y + (end_y - start_y) * t
                if points and abs(points[-1][0] - x) < 1e-9 and abs(points[-1][1] - y) < 1e-9:
                    continue
                points.append((x, y))
        else:
            raise ValueError(f"Unsupported segment kind: {kind}")

    if len(points) < 3:
        raise ValueError("Profile tessellation produced fewer than three points.")

    if points[0] != points[-1]:
        points.append(points[0])

    return points


def resolve_profile_points(
    operation: dict[str, Any],
    *,
    arc_segments: int = 8,
) -> list[tuple[float, float]]:
    center_angle_deg = float(operation["centerAngleDeg"])
    vertices = operation.get("vertices")
    if vertices:
        points: list[tuple[float, float]] = []
        for vertex in vertices:
            x, y = polar_xy(center_angle_deg + float(vertex["angleDeg"]), float(vertex["radiusMm"]))
            if points and abs(points[-1][0] - x) < 1e-9 and abs(points[-1][1] - y) < 1e-9:
                continue
            points.append((x, y))
        if len(points) < 3:
            raise ValueError("Vertex profile produced fewer than three points.")
        return points

    segments = operation.get("segments")
    if not segments:
        raise ValueError("polar_profile_cut requires segments or vertices.")
    tessellated = tessellate_segments(segments, center_angle_deg, arc_segments=arc_segments)
    return tessellated[:-1] if tessellated and tessellated[0] == tessellated[-1] else tessellated


@dataclass(frozen=True)
class BoundingBoxMm:
    x_min: float
    x_max: float
    y_min: float
    y_max: float
    z_min: float
    z_max: float

    def as_dict(self) -> dict[str, float]:
        return {
            "xMin": self.x_min,
            "xMax": self.x_max,
            "yMin": self.y_min,
            "yMax": self.y_max,
            "zMin": self.z_min,
            "zMax": self.z_max,
        }


@dataclass(frozen=True)
class GeometryMetrics:
    mass_kg: float
    volume_mm3: float
    bounding_box_mm: BoundingBoxMm
    slot_count: int | None = None
    stack_sheet_count: int | None = None
    single_sheet_mass_kg: float | None = None
    warnings: tuple[str, ...] = ()

    def as_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "massKg": self.mass_kg,
            "volumeMm3": self.volume_mm3,
            "boundingBoxMm": self.bounding_box_mm.as_dict(),
            "warnings": list(self.warnings),
        }
        if self.slot_count is not None:
            payload["slotCount"] = self.slot_count
        if self.stack_sheet_count is not None:
            payload["stackSheetCount"] = self.stack_sheet_count
        if self.single_sheet_mass_kg is not None:
            payload["singleSheetMassKg"] = self.single_sheet_mass_kg
        return payload
