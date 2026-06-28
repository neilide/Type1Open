from __future__ import annotations

import math
from dataclasses import dataclass
from typing import Any

from shapely.geometry import Point, Polygon
from shapely.validation import make_valid

from ..polar import polar_xy, resolve_profile_points, tessellate_segments


@dataclass(frozen=True)
class VoidCutInstance:
    center_angle_deg: float
    segments: list[dict[str, Any]]
    arc_segments: int = 8


def _normalize_angle_deg(angle: float) -> float:
    while angle <= -180.0:
        angle += 360.0
    while angle > 180.0:
        angle -= 360.0
    return angle


def _absolute_angle_deg(x_mm: float, y_mm: float) -> float:
    return math.degrees(math.atan2(x_mm, y_mm))


def _point_in_polygon(x: float, y: float, polygon: list[tuple[float, float]]) -> bool:
    if len(polygon) < 3:
        return False
    shape = Polygon(polygon)
    if not shape.is_valid:
        shape = make_valid(shape)
    return bool(shape.contains(Point(x, y)))


def _annulus_from_ir(ir: dict[str, Any]) -> tuple[float, float] | None:
    for operation in ir.get("operations") or []:
        if operation.get("op") == "annulus_extrude":
            return float(operation["innerRadiusMm"]), float(operation["outerRadiusMm"])
    return None


def _collect_void_cuts(ir: dict[str, Any]) -> list[VoidCutInstance]:
    operations = ir.get("operations") or []
    pattern_by_target: dict[str, dict[str, Any]] = {}
    standalone_cuts: list[dict[str, Any]] = []

    for operation in operations:
        if operation.get("op") == "circular_pattern":
            pattern_by_target[str(operation["targetOpId"])] = operation
        elif operation.get("op") == "polar_profile_cut":
            if str(operation["id"]) not in pattern_by_target:
                standalone_cuts.append(operation)

    cuts: list[VoidCutInstance] = []

    def append_instances(cut: dict[str, Any], count: int, full_angle_deg: float) -> None:
        center = float(cut.get("centerAngleDeg", 0.0))
        step = full_angle_deg / count if count else full_angle_deg
        arc_segments = int(cut.get("arcSegments", 8))
        segments = cut.get("segments") or []
        for index in range(count):
            cuts.append(
                VoidCutInstance(
                    center_angle_deg=center + step * index,
                    segments=segments,
                    arc_segments=arc_segments,
                )
            )

    for operation in operations:
        if operation.get("op") != "polar_profile_cut":
            continue
        op_id = str(operation["id"])
        pattern = pattern_by_target.get(op_id)
        if pattern is not None:
            append_instances(operation, int(pattern["count"]), float(pattern["fullAngleDeg"]))
        elif operation in standalone_cuts:
            append_instances(operation, 1, 360.0)

    return cuts


def _body_void_from_segments(
    segments: list[dict[str, Any]],
) -> tuple[float, float, float, float] | None:
    yoke_radius: float | None = None
    body_left: float | None = None
    body_right: float | None = None
    shoe_radius: float | None = None

    for segment in segments:
        kind = segment.get("kind")
        if kind == "radial_line" and yoke_radius is None:
            yoke_radius = float(segment["startRadiusMm"])
            body_left = float(segment["angleDeg"])
        elif kind == "concentric_arc" and shoe_radius is None:
            body_left = min(float(segment["startAngleDeg"]), float(segment["endAngleDeg"]))
            body_right = max(float(segment["startAngleDeg"]), float(segment["endAngleDeg"]))
            shoe_radius = float(segment["radiusMm"])

    if yoke_radius is None or body_left is None or body_right is None or shoe_radius is None:
        return None
    return body_left, body_right, yoke_radius, shoe_radius


def _point_in_void_cut(x_mm: float, y_mm: float, cut: VoidCutInstance) -> bool:
    if cut.segments:
        if len(cut.segments) <= 4:
            body = _body_void_from_segments(cut.segments)
            if body is not None:
                body_left, body_right, yoke_radius, shoe_radius = body
                local_angle = _normalize_angle_deg(_absolute_angle_deg(x_mm, y_mm) - cut.center_angle_deg)
                radius = math.hypot(x_mm, y_mm)
                if body_left - 1e-6 <= local_angle <= body_right + 1e-6:
                    if yoke_radius - 1e-6 <= radius <= shoe_radius + 1e-6:
                        return True

        points = tessellate_segments(cut.segments, cut.center_angle_deg, arc_segments=cut.arc_segments)
        if points and points[0] == points[-1]:
            points = points[:-1]
        if _point_in_polygon(x_mm, y_mm, points):
            return True
        return False

    points = resolve_profile_points(
        {
            "centerAngleDeg": cut.center_angle_deg,
            "vertices": [],
            "segments": cut.segments,
        }
    )
    return _point_in_polygon(x_mm, y_mm, points)


class SectionSolidProbe:
    """2D mid-plane solid probe replayed from Geometry IR extrude/cut operations."""

    def __init__(self, ir: dict[str, Any]):
        annulus = _annulus_from_ir(ir)
        if annulus is None:
            raise ValueError("Section replay requires annulus_extrude in Geometry IR.")
        self.inner_radius_mm, self.outer_radius_mm = annulus
        self.void_cuts = _collect_void_cuts(ir)
        self.method = "ir_section_replay"

    def contains(self, x_mm: float, y_mm: float) -> tuple[bool, str | None]:
        radius = math.hypot(x_mm, y_mm)
        if radius < self.inner_radius_mm - 1e-6 or radius > self.outer_radius_mm + 1e-6:
            return False, None
        for cut in self.void_cuts:
            if _point_in_void_cut(x_mm, y_mm, cut):
                return False, None
        return True, None

    def contains_polar(self, center_angle_deg: float, angle_deg: float, radius_mm: float) -> tuple[bool, str | None]:
        x_mm, y_mm = polar_xy(center_angle_deg + angle_deg, radius_mm)
        return self.contains(x_mm, y_mm)


def _void_cuts_by_operation_id(ir: dict[str, Any], operation_ids: set[str]) -> list[VoidCutInstance]:
    operations = ir.get("operations") or []
    pattern_by_target: dict[str, dict[str, Any]] = {}
    for operation in operations:
        if operation.get("op") == "circular_pattern":
            pattern_by_target[str(operation["targetOpId"])] = operation

    cuts: list[VoidCutInstance] = []
    for operation in operations:
        if operation.get("op") != "polar_profile_cut":
            continue
        if str(operation.get("id")) not in operation_ids:
            continue
        pattern = pattern_by_target.get(str(operation["id"]))
        count = int(pattern["count"]) if pattern else 1
        full_angle = float(pattern["fullAngleDeg"]) if pattern else 360.0
        step = full_angle / count if count else full_angle
        center = float(operation.get("centerAngleDeg", 0.0))
        segments = operation.get("segments") or []
        arc_segments = int(operation.get("arcSegments", 8))
        for index in range(count):
            cuts.append(
                VoidCutInstance(
                    center_angle_deg=center + step * index,
                    segments=segments,
                    arc_segments=arc_segments,
                )
            )
    return cuts


def _winding_dimensions_from_ir(ir: dict[str, Any]) -> dict[str, float] | None:
    provenance = ir.get("provenance") or {}
    winding = provenance.get("windingDimensionsMm")
    if isinstance(winding, dict) and {"innerRadius", "outerRadius", "tangentialWidth"} <= set(winding):
        return {
            "innerRadiusMm": float(winding["innerRadius"]),
            "outerRadiusMm": float(winding["outerRadius"]),
            "tangentialWidthMm": float(winding["tangentialWidth"]),
        }
    hints = ir.get("validationHints") or {}
    if {"windingInnerRadiusMm", "windingOuterRadiusMm"} <= set(hints):
        tangential = float(hints.get("windingTangentialWidthMm", 0.0))
        if tangential <= 0.0:
            return None
        return {
            "innerRadiusMm": float(hints["windingInnerRadiusMm"]),
            "outerRadiusMm": float(hints["windingOuterRadiusMm"]),
            "tangentialWidthMm": tangential,
        }
    return None


def _point_in_winding_pocket(
    x_mm: float,
    y_mm: float,
    winding: dict[str, float],
    *,
    center_angle_deg: float = 0.0,
) -> bool:
    """Copper pocket band inside one slot pitch (radial band + tangential width)."""
    local_angle = _normalize_angle_deg(_absolute_angle_deg(x_mm, y_mm) - center_angle_deg)
    radius = math.hypot(x_mm, y_mm)
    if radius < winding["innerRadiusMm"] - 1e-6 or radius > winding["outerRadiusMm"] + 1e-6:
        return False
    half_deg = math.degrees(math.atan2(winding["tangentialWidthMm"] / 2.0, max(radius, 1e-6)))
    return abs(local_angle) <= half_deg + 1e-6


def _void_polygons(cuts: list[VoidCutInstance]) -> list[list[tuple[float, float]]]:
    polygons: list[list[tuple[float, float]]] = []
    for cut in cuts:
        points = tessellate_segments(cut.segments, cut.center_angle_deg, arc_segments=cut.arc_segments)
        if points and points[0] == points[-1]:
            points = points[:-1]
        if len(points) >= 3:
            polygons.append(points)
    return polygons


def _point_in_any_void_polygons(x_mm: float, y_mm: float, polygons: list[list[tuple[float, float]]]) -> bool:
    for polygon in polygons:
        if _point_in_polygon(x_mm, y_mm, polygon):
            return True
    return False


def _seed_slot_cuts(cuts: list[VoidCutInstance], center_angle_deg: float = 0.0) -> list[VoidCutInstance]:
    return [cut for cut in cuts if abs(_normalize_angle_deg(cut.center_angle_deg - center_angle_deg)) < 0.5]


def analyze_cross_section(
    ir: dict[str, Any],
    *,
    slot_count: int,
    yoke_outer_radius_mm: float,
    gap_flux_density_t: float = 0.35,
    poles: int = 2,
    active_stack_length_mm: float = 95.0,
    stacking_factor: float = 0.95,
    air_gap_radius_mm: float = 251.0,
    tooth_tip_width_mm: float = 24.0,
    samples_per_axis: int = 72,
) -> dict[str, float]:
    """Integrate one slot-pitch wedge areas from Geometry IR section replay."""
    probe = SectionSolidProbe(ir)
    seed_void_polygons = _void_polygons(
        _seed_slot_cuts(
            _void_cuts_by_operation_id(
                ir,
                {"stator_slot_body", "stator_winding_tip", "stator_od_mouth"},
            )
        )
    )
    yoke_duct_polygons = _void_polygons(
        _void_cuts_by_operation_id(ir, {"stator_yoke_duct"})
    )
    mounting_bolt_polygons = _void_polygons(
        _void_cuts_by_operation_id(ir, {"stator_mounting_bolt_hole"})
    )
    winding = _winding_dimensions_from_ir(ir)
    pitch_deg = 360.0 / max(3, slot_count)
    half_pitch = pitch_deg / 2.0

    r_min = probe.inner_radius_mm
    r_max = probe.outer_radius_mm
    dr = (r_max - r_min) / samples_per_axis

    counts = {
        "slot_void": 0.0,
        "winding_pocket": 0.0,
        "tooth_iron": 0.0,
        "yoke_iron": 0.0,
        "yoke_duct_void": 0.0,
        "mounting_bolt_void": 0.0,
    }

    for ir_index in range(samples_per_axis):
        radius_inner = r_min + ir_index * dr
        radius_outer = radius_inner + dr
        radius_mid = (radius_inner + radius_outer) / 2.0
        ring_area_element = 0.5 * (radius_outer**2 - radius_inner**2) * math.radians(pitch_deg)
        cell_area = ring_area_element / samples_per_axis

        for itheta in range(samples_per_axis):
            angle_deg = -half_pitch + (itheta + 0.5) * (pitch_deg / samples_per_axis)
            x_mm, y_mm = polar_xy(angle_deg, radius_mid)
            radius = math.hypot(x_mm, y_mm)
            if radius < probe.inner_radius_mm or radius > probe.outer_radius_mm:
                continue
            if _point_in_any_void_polygons(x_mm, y_mm, seed_void_polygons):
                if winding is not None and _point_in_winding_pocket(x_mm, y_mm, winding):
                    counts["winding_pocket"] += cell_area
                else:
                    counts["slot_void"] += cell_area
            elif _point_in_any_void_polygons(x_mm, y_mm, yoke_duct_polygons):
                counts["yoke_duct_void"] += cell_area
            elif _point_in_any_void_polygons(x_mm, y_mm, mounting_bolt_polygons):
                counts["mounting_bolt_void"] += cell_area
            elif radius <= yoke_outer_radius_mm + 1e-6:
                counts["yoke_iron"] += cell_area
            else:
                counts["tooth_iron"] += cell_area

    gross_annulus_area_mm2 = math.pi * (probe.outer_radius_mm**2 - probe.inner_radius_mm**2) / slot_count
    slot_void_area_mm2 = counts["slot_void"]
    winding_pocket_area_mm2 = counts["winding_pocket"]
    tooth_iron_area_mm2 = counts["tooth_iron"]
    yoke_iron_area_mm2 = counts["yoke_iron"]
    yoke_duct_void_area_mm2 = counts["yoke_duct_void"]
    mounting_bolt_void_area_mm2 = counts["mounting_bolt_void"]
    inter_slot_tip_land_area_mm2 = max(0.0, gross_annulus_area_mm2 - sum(counts.values()))

    active_length_m = active_stack_length_mm / 1000.0
    pole_pitch_m = math.pi * air_gap_radius_mm / 1000.0
    pole_flux_wb = (2.0 / math.pi) * gap_flux_density_t * pole_pitch_m * active_length_m
    teeth_per_pole = slot_count / poles
    # Lumped axial flux path areas aligned with TF-CALC-000036 (tip width × stack; full yoke depth × stack).
    tooth_flux_area_m2 = max(
        teeth_per_pole * (tooth_tip_width_mm / 1000.0) * active_length_m * stacking_factor,
        1.0e-9,
    )
    yoke_depth_m = max((yoke_outer_radius_mm - probe.inner_radius_mm) / 1000.0, 1.0e-6)
    yoke_flux_area_m2 = max(yoke_depth_m * active_length_m * stacking_factor, 1.0e-9)
    b_tooth_t = pole_flux_wb / tooth_flux_area_m2
    b_yoke_t = 0.5 * pole_flux_wb / yoke_flux_area_m2

    return {
        "grossAnnulusAreaMm2": gross_annulus_area_mm2,
        "slotVoidAreaMm2": slot_void_area_mm2,
        "windingPocketAreaMm2": winding_pocket_area_mm2,
        "toothIronAreaMm2": tooth_iron_area_mm2,
        "yokeIronAreaMm2": yoke_iron_area_mm2,
        "yokeDuctVoidAreaMm2": yoke_duct_void_area_mm2,
        "mountingBoltVoidAreaMm2": mounting_bolt_void_area_mm2,
        "interSlotTipLandAreaMm2": inter_slot_tip_land_area_mm2,
        "slotVoidFraction": slot_void_area_mm2 / gross_annulus_area_mm2 if gross_annulus_area_mm2 else 0.0,
        "yokeToToothAreaRatio": yoke_iron_area_mm2 / tooth_iron_area_mm2 if tooth_iron_area_mm2 else 0.0,
        "toothFluxAreaM2": tooth_flux_area_m2,
        "yokeFluxAreaM2": yoke_flux_area_m2,
        "fluxAreaMethod": "lumped_analytic_path_areas_tf_calc_000036",
        "bToothFluxDensityT": b_tooth_t,
        "bYokeFluxDensityT": b_yoke_t,
        "poleFluxMwb": pole_flux_wb * 1000.0,
    }
