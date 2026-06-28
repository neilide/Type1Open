"""Generate full-scale cassette stator lamination Geometry IR."""

from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from ..checks.section_replay import analyze_cross_section
from ..polar import polar_xy


@dataclass(frozen=True)
class StatorLaminationMotorSection:
    stage_index: int = 1
    stator_inner_radius_mm: float = 110.0
    stator_outer_radius_mm: float = 250.0
    stator_slot_count: int = 36
    stator_yoke_outer_radius_mm: float = 188.0
    stator_tooth_tip_width_mm: float = 24.0
    stator_tooth_stem_width_mm: float = 17.0
    stator_tooth_shoe_width_mm: float = 30.0
    stator_tooth_shoe_depth_mm: float = 8.0
    stator_slot_opening_width_mm: float = 9.5
    slot_liner_thickness_mm: float = 1.0
    slot_wedge_depth_mm: float = 5.0
    slot_wedge_width_mm: float = 8.0
    winding_pack_clearance_mm: float = 2.0
    winding_inner_radius_mm: float | None = None
    winding_outer_radius_mm: float | None = None
    lamination_sheet_thickness_mm: float = 0.35
    active_stack_length_mm: float = 95.0
    lamination_stack_count: int = 0
    stacking_factor: float = 0.95
    lamination_witness_groove_count: int = 12
    lamination_witness_groove_depth_mm: float = 0.35
    lamination_steel_density_kg_m3: float = 7850.0
    end_lamination_count_each_end: int = 5
    end_lamination_thickness_mm: float = 0.5
    laser_exit_radius_mm: float = 0.8
    scrap_exit_radius_mm: float = 0.5
    yoke_duct_count: int = 6
    yoke_duct_diameter_mm: float = 8.0
    mounting_bolt_count: int = 6
    mounting_bolt_pcd_radius_mm: float = 135.0
    mounting_bolt_clearance_hole_diameter_mm: float = 13.5
    mounting_bolt_angle_offset_deg: float = 30.0
    mounting_bolt_size: str = "M12"
    source_request_path: str | None = None

    @classmethod
    def from_motor_section_json(cls, payload: dict[str, Any]) -> StatorLaminationMotorSection:
        section = payload.get("motor_section", payload)
        return cls(
            stage_index=int(section.get("stage_index", 1)),
            stator_inner_radius_mm=float(section["stator_inner_radius_mm"]),
            stator_outer_radius_mm=float(section["stator_outer_radius_mm"]),
            stator_slot_count=int(section.get("stator_slot_count", 36)),
            stator_yoke_outer_radius_mm=float(section["stator_yoke_outer_radius_mm"]),
            stator_tooth_tip_width_mm=float(section.get("stator_tooth_tip_width_mm", 24.0)),
            stator_tooth_stem_width_mm=float(section["stator_tooth_stem_width_mm"]),
            stator_tooth_shoe_width_mm=float(section["stator_tooth_shoe_width_mm"]),
            stator_tooth_shoe_depth_mm=float(section["stator_tooth_shoe_depth_mm"]),
            stator_slot_opening_width_mm=float(section["stator_slot_opening_width_mm"]),
            slot_liner_thickness_mm=float(section.get("slot_liner_thickness_mm", 1.0)),
            slot_wedge_depth_mm=float(section.get("slot_wedge_depth_mm", 5.0)),
            slot_wedge_width_mm=float(section.get("slot_wedge_width_mm", 8.0)),
            winding_pack_clearance_mm=float(section.get("winding_pack_clearance_mm", 2.0)),
            winding_inner_radius_mm=(
                float(section["winding_inner_radius_mm"]) if "winding_inner_radius_mm" in section else None
            ),
            winding_outer_radius_mm=(
                float(section["winding_outer_radius_mm"]) if "winding_outer_radius_mm" in section else None
            ),
            lamination_sheet_thickness_mm=float(
                section.get("lamination_sheet_thickness_mm", section.get("lamination_witness_groove_depth_mm", 0.35))
            ),
            active_stack_length_mm=float(section.get("active_stack_length_mm", 95.0)),
            lamination_stack_count=int(section.get("lamination_stack_count", 0)),
            stacking_factor=float(section.get("stacking_factor", 0.95)),
            lamination_witness_groove_count=int(section.get("lamination_witness_groove_count", 12)),
            lamination_witness_groove_depth_mm=float(
                section.get("lamination_witness_groove_depth_mm", section.get("lamination_sheet_thickness_mm", 0.35))
            ),
            end_lamination_count_each_end=int(section.get("end_lamination_count_each_end", 5)),
            end_lamination_thickness_mm=float(section.get("end_lamination_thickness_mm", 0.5)),
            laser_exit_radius_mm=float(section.get("laser_exit_radius_mm", 0.8)),
            scrap_exit_radius_mm=float(section.get("scrap_exit_radius_mm", 0.5)),
            yoke_duct_count=int(section.get("yoke_duct_count", 6)),
            yoke_duct_diameter_mm=float(section.get("yoke_duct_diameter_mm", 8.0)),
            mounting_bolt_count=int(section.get("mounting_bolt_count", 6)),
            mounting_bolt_pcd_radius_mm=float(section.get("mounting_bolt_pcd_radius_mm", 135.0)),
            mounting_bolt_clearance_hole_diameter_mm=float(
                section.get("mounting_bolt_clearance_hole_diameter_mm", 13.5)
            ),
            mounting_bolt_angle_offset_deg=float(section.get("mounting_bolt_angle_offset_deg", 30.0)),
            mounting_bolt_size=str(section.get("mounting_bolt_size", "M12")),
        )


def _deg(value_rad: float) -> float:
    return value_rad * 180.0 / math.pi


def compute_slot_angles(section: StatorLaminationMotorSection) -> dict[str, float]:
    slot_count = max(3, section.stator_slot_count)
    slot_pitch_mm = 2.0 * math.pi * section.stator_yoke_outer_radius_mm / slot_count
    slot_body_width_mm = max(1.0, slot_pitch_mm - section.stator_tooth_stem_width_mm)
    body_half_rad = math.atan2(slot_body_width_mm / 2.0, section.stator_yoke_outer_radius_mm)
    opening_half_rad = math.atan2(section.stator_slot_opening_width_mm / 2.0, section.stator_outer_radius_mm)
    stem_half_rad = math.atan2(section.stator_tooth_stem_width_mm / 2.0, section.stator_yoke_outer_radius_mm)
    shoe_half_rad = math.atan2(section.stator_tooth_shoe_width_mm / 2.0, section.stator_outer_radius_mm)
    shoe_bottom_mm = section.stator_outer_radius_mm - section.stator_tooth_shoe_depth_mm
    body_half_deg = _deg(body_half_rad)
    opening_half_deg = _deg(opening_half_rad)
    return {
        "slotPitchMm": slot_pitch_mm,
        "slotBodyWidthMm": slot_body_width_mm,
        "bodyHalfDeg": body_half_deg,
        "openingHalfDeg": opening_half_deg,
        "bodyFullDeg": body_half_deg * 2.0,
        "mouthFullDeg": opening_half_deg * 2.0,
        "stemHalfDeg": _deg(stem_half_rad),
        "shoeHalfDeg": _deg(shoe_half_rad),
        "shoeBottomRadiusMm": shoe_bottom_mm,
    }


def compute_winding_dimensions(section: StatorLaminationMotorSection, angles: dict[str, float]) -> dict[str, float]:
    slot_body_width_mm = angles["slotBodyWidthMm"]
    shoe_bottom_mm = angles["shoeBottomRadiusMm"]
    yoke_outer_mm = section.stator_yoke_outer_radius_mm
    winding_tangential_width_mm = max(
        1.0,
        slot_body_width_mm
        - 2.0 * section.slot_liner_thickness_mm
        - 2.0 * section.winding_pack_clearance_mm,
    )
    winding_radial_depth_mm = max(
        1.0,
        shoe_bottom_mm
        - yoke_outer_mm
        - section.slot_wedge_depth_mm
        - section.winding_pack_clearance_mm,
    )
    winding_inner = section.winding_inner_radius_mm or (yoke_outer_mm + section.winding_pack_clearance_mm)
    winding_outer = section.winding_outer_radius_mm or (
        yoke_outer_mm + section.winding_pack_clearance_mm + winding_radial_depth_mm
    )
    winding_mid_radius_mm = (winding_inner + winding_outer) / 2.0
    winding_half_at_outer_deg = _deg(math.atan2(winding_tangential_width_mm / 2.0, winding_outer))
    winding_half_at_mid_deg = _deg(math.atan2(winding_tangential_width_mm / 2.0, winding_mid_radius_mm))
    layer_offset_mm = winding_radial_depth_mm / 4.0
    coil_circle_radius_mm = max(
        1.0,
        min(winding_tangential_width_mm, winding_radial_depth_mm) / 2.0 * 0.88,
    )
    return {
        "windingTangentialWidthMm": winding_tangential_width_mm,
        "windingRadialDepthMm": winding_radial_depth_mm,
        "windingInnerRadiusMm": winding_inner,
        "windingOuterRadiusMm": winding_outer,
        "windingMidRadiusMm": winding_mid_radius_mm,
        "windingHalfAtOuterDeg": winding_half_at_outer_deg,
        "windingHalfAtMidDeg": winding_half_at_mid_deg,
        "layerOffsetMm": layer_offset_mm,
        "coilCircleRadiusMm": coil_circle_radius_mm,
    }


def build_winding_tip_segments(
    angles: dict[str, float],
    winding: dict[str, float],
) -> list[dict[str, Any]]:
    """Additional void above the shoe arc through winding outer radius."""
    winding_half = winding["windingHalfAtOuterDeg"]
    shoe = angles["shoeBottomRadiusMm"]
    winding_outer = winding["windingOuterRadiusMm"]

    return [
        {
            "kind": "radial_line",
            "angleDeg": winding_half,
            "startRadiusMm": shoe,
            "endRadiusMm": winding_outer,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": winding_half,
            "endAngleDeg": -winding_half,
            "radiusMm": winding_outer,
        },
        {
            "kind": "radial_line",
            "angleDeg": -winding_half,
            "startRadiusMm": winding_outer,
            "endRadiusMm": shoe,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": -winding_half,
            "endAngleDeg": winding_half,
            "radiusMm": shoe,
        },
    ]


def _fillet_span_deg(radius_mm: float, fillet_radius_mm: float) -> float:
    if fillet_radius_mm <= 0.0:
        return 0.0
    ratio = min(0.95, fillet_radius_mm / max(radius_mm, fillet_radius_mm))
    return math.degrees(ratio)


def build_od_mouth_segments(section: StatorLaminationMotorSection, angles: dict[str, float]) -> list[dict[str, Any]]:
    """Narrowed lamination mouth at the outer diameter with laser/scrap fillet placeholders."""
    body_half = angles["bodyHalfDeg"]
    opening_half = angles["openingHalfDeg"]
    shoe = angles["shoeBottomRadiusMm"]
    outer = section.stator_outer_radius_mm
    laser_r = max(0.0, section.laser_exit_radius_mm)
    scrap_r = max(0.0, section.scrap_exit_radius_mm)
    shoe_fillet_span = _fillet_span_deg(shoe, laser_r)
    mouth_fillet_span = _fillet_span_deg(outer, scrap_r)

    segments: list[dict[str, Any]] = []
    if laser_r > 0.0 and shoe_fillet_span > 0.0:
        segments.append(
            {
                "kind": "polar_fillet_arc",
                "startAngleDeg": body_half - shoe_fillet_span,
                "endAngleDeg": body_half + shoe_fillet_span,
                "radiusMm": shoe + laser_r,
                "filletCenterRadiusMm": laser_r,
            }
        )
    else:
        segments.append(
            {
                "kind": "polar_chord",
                "startAngleDeg": body_half,
                "startRadiusMm": shoe,
                "endAngleDeg": opening_half,
                "endRadiusMm": outer,
                "tessellationSteps": 4,
            }
        )
        segments.extend(
            [
                {
                    "kind": "concentric_arc",
                    "startAngleDeg": opening_half,
                    "endAngleDeg": -opening_half,
                    "radiusMm": outer,
                },
                {
                    "kind": "polar_chord",
                    "startAngleDeg": -opening_half,
                    "startRadiusMm": outer,
                    "endAngleDeg": -body_half,
                    "endRadiusMm": shoe,
                    "tessellationSteps": 4,
                },
                {
                    "kind": "concentric_arc",
                    "startAngleDeg": -body_half,
                    "endAngleDeg": body_half,
                    "radiusMm": shoe,
                },
            ]
        )
        return segments

    segments.append(
        {
            "kind": "polar_chord",
            "startAngleDeg": body_half + shoe_fillet_span,
            "startRadiusMm": shoe + laser_r,
            "endAngleDeg": opening_half - mouth_fillet_span,
            "endRadiusMm": outer - scrap_r,
            "tessellationSteps": 4,
        }
    )
    if scrap_r > 0.0 and mouth_fillet_span > 0.0:
        segments.append(
            {
                "kind": "polar_fillet_arc",
                "startAngleDeg": opening_half - mouth_fillet_span,
                "endAngleDeg": opening_half + mouth_fillet_span,
                "radiusMm": outer - scrap_r,
                "filletCenterRadiusMm": scrap_r,
            }
        )
    segments.append(
        {
            "kind": "concentric_arc",
            "startAngleDeg": opening_half + mouth_fillet_span,
            "endAngleDeg": -opening_half - mouth_fillet_span,
            "radiusMm": outer,
        }
    )
    if scrap_r > 0.0 and mouth_fillet_span > 0.0:
        segments.append(
            {
                "kind": "polar_fillet_arc",
                "startAngleDeg": -opening_half - mouth_fillet_span,
                "endAngleDeg": -opening_half + mouth_fillet_span,
                "radiusMm": outer - scrap_r,
                "filletCenterRadiusMm": scrap_r,
            }
        )
    segments.append(
        {
            "kind": "polar_chord",
            "startAngleDeg": -opening_half + mouth_fillet_span,
            "startRadiusMm": outer - scrap_r,
            "endAngleDeg": -body_half - shoe_fillet_span,
            "endRadiusMm": shoe + laser_r,
            "tessellationSteps": 4,
        }
    )
    segments.append(
        {
            "kind": "polar_fillet_arc",
            "startAngleDeg": -body_half - shoe_fillet_span,
            "endAngleDeg": -body_half + shoe_fillet_span,
            "radiusMm": shoe + laser_r,
            "filletCenterRadiusMm": laser_r,
        }
    )
    segments.append(
        {
            "kind": "concentric_arc",
            "startAngleDeg": -body_half + shoe_fillet_span,
            "endAngleDeg": body_half - shoe_fillet_span,
            "radiusMm": shoe,
        }
    )
    return segments


def build_body_only_segments(section: StatorLaminationMotorSection, angles: dict[str, float]) -> list[dict[str, Any]]:
    body_half = angles["bodyHalfDeg"]
    shoe = angles["shoeBottomRadiusMm"]
    yoke = section.stator_yoke_outer_radius_mm
    return [
        {"kind": "radial_line", "angleDeg": -body_half, "startRadiusMm": yoke, "endRadiusMm": shoe},
        {"kind": "concentric_arc", "startAngleDeg": -body_half, "endAngleDeg": body_half, "radiusMm": shoe},
        {"kind": "radial_line", "angleDeg": body_half, "startRadiusMm": shoe, "endRadiusMm": yoke},
        {"kind": "concentric_arc", "startAngleDeg": body_half, "endAngleDeg": -body_half, "radiusMm": yoke},
    ]


def build_witness_groove_segments(section: StatorLaminationMotorSection) -> list[dict[str, Any]]:
    """Shallow OD notch for stack-alignment witness marks on the lamination sheet."""
    outer = section.stator_outer_radius_mm
    depth = max(0.05, section.lamination_witness_groove_depth_mm)
    inner_radius = max(outer - depth, section.stator_yoke_outer_radius_mm + 1.0)
    half_angular_deg = _deg(math.atan2(0.8, outer))

    return [
        {
            "kind": "radial_line",
            "angleDeg": -half_angular_deg,
            "startRadiusMm": inner_radius,
            "endRadiusMm": outer,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": -half_angular_deg,
            "endAngleDeg": half_angular_deg,
            "radiusMm": outer,
        },
        {
            "kind": "radial_line",
            "angleDeg": half_angular_deg,
            "startRadiusMm": outer,
            "endRadiusMm": inner_radius,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": half_angular_deg,
            "endAngleDeg": -half_angular_deg,
            "radiusMm": inner_radius,
        },
    ]


def build_polar_hole_segments(center_radius_mm: float, hole_radius_mm: float, sides: int = 16) -> list[dict[str, Any]]:
    """Closed polygon void for a circular hole centered on local angle 0 at center_radius_mm."""
    hole_center_x, hole_center_y = polar_xy(0.0, center_radius_mm)
    vertices: list[tuple[float, float]] = []
    for index in range(sides):
        theta = 2.0 * math.pi * index / sides
        x_mm = hole_center_x + hole_radius_mm * math.sin(theta)
        y_mm = hole_center_y + hole_radius_mm * math.cos(theta)
        radius_mm = math.hypot(x_mm, y_mm)
        angle_deg = _deg(math.atan2(x_mm, y_mm))
        vertices.append((angle_deg, radius_mm))

    segments: list[dict[str, Any]] = []
    for index in range(sides):
        start_angle_deg, start_radius_mm = vertices[index]
        end_angle_deg, end_radius_mm = vertices[(index + 1) % sides]
        segments.append(
            {
                "kind": "polar_chord",
                "startAngleDeg": start_angle_deg,
                "startRadiusMm": start_radius_mm,
                "endAngleDeg": end_angle_deg,
                "endRadiusMm": end_radius_mm,
            }
        )
    return segments


def build_yoke_duct_hole_segments(duct_land_radius_mm: float, hole_radius_mm: float, sides: int = 12) -> list[dict[str, Any]]:
    """Closed polygon void for one yoke cooling duct hole in the cut-local frame."""
    return build_polar_hole_segments(duct_land_radius_mm, hole_radius_mm, sides=sides)


def build_yoke_duct_operations(section: StatorLaminationMotorSection) -> list[dict[str, Any]]:
    """Axial cooling duct voids in the yoke region only (not at tooth OD / air gap)."""
    if section.yoke_duct_count <= 0 or section.yoke_duct_diameter_mm <= 0.0:
        return []

    hole_radius_mm = section.yoke_duct_diameter_mm / 2.0
    land_radius_mm = (section.stator_inner_radius_mm + section.stator_yoke_outer_radius_mm) / 2.0
    land_radius_mm = min(land_radius_mm, section.stator_yoke_outer_radius_mm - hole_radius_mm - 1.0)
    land_radius_mm = max(land_radius_mm, section.stator_inner_radius_mm + hole_radius_mm + 1.0)

    return [
        {
            "op": "polar_profile_cut",
            "id": "stator_yoke_duct",
            "centerAngleDeg": 0.0,
            "arcSegments": 12,
            "throughAll": True,
            "segments": build_yoke_duct_hole_segments(land_radius_mm, hole_radius_mm),
        },
        {
            "op": "circular_pattern",
            "id": "stator_yoke_duct_pattern",
            "targetOpId": "stator_yoke_duct",
            "count": section.yoke_duct_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        },
    ]


def mounting_bolt_angles_deg(section: StatorLaminationMotorSection) -> list[float]:
    if section.mounting_bolt_count <= 0:
        return []
    step = 360.0 / section.mounting_bolt_count
    return [section.mounting_bolt_angle_offset_deg + step * index for index in range(section.mounting_bolt_count)]


def build_mounting_bolt_operations(section: StatorLaminationMotorSection) -> list[dict[str, Any]]:
    """Clearance through-holes in the yoke region for stator stack clamp bolts (TF-CALC-000041)."""
    if section.mounting_bolt_count <= 0 or section.mounting_bolt_clearance_hole_diameter_mm <= 0.0:
        return []

    hole_radius_mm = section.mounting_bolt_clearance_hole_diameter_mm / 2.0
    return [
        {
            "op": "polar_profile_cut",
            "id": "stator_mounting_bolt_hole",
            "centerAngleDeg": section.mounting_bolt_angle_offset_deg,
            "arcSegments": 16,
            "throughAll": True,
            "segments": build_polar_hole_segments(section.mounting_bolt_pcd_radius_mm, hole_radius_mm),
        },
        {
            "op": "circular_pattern",
            "id": "stator_mounting_bolt_hole_pattern",
            "targetOpId": "stator_mounting_bolt_hole",
            "count": section.mounting_bolt_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        },
    ]


def build_winding_pocket_operations(
    section: StatorLaminationMotorSection,
    angles: dict[str, float],
    winding: dict[str, float],
) -> list[dict[str, Any]]:
    """Stacked slot cuts: body wedge, winding tip pocket, narrowed OD mouth, witness grooves."""
    slot_count = max(3, section.stator_slot_count)
    inter_slot_angle_deg = 360.0 / slot_count / 2.0
    witness_count = max(0, section.lamination_witness_groove_count)

    operations: list[dict[str, Any]] = [
        {
            "op": "polar_profile_cut",
            "id": "stator_slot_body",
            "centerAngleDeg": 0.0,
            "arcSegments": 8,
            "throughAll": True,
            "segments": build_body_only_segments(section, angles),
        },
        {
            "op": "polar_profile_cut",
            "id": "stator_winding_tip",
            "centerAngleDeg": 0.0,
            "arcSegments": 8,
            "throughAll": True,
            "segments": build_winding_tip_segments(angles, winding),
        },
        {
            "op": "polar_profile_cut",
            "id": "stator_od_mouth",
            "centerAngleDeg": 0.0,
            "arcSegments": 8,
            "throughAll": True,
            "segments": build_od_mouth_segments(section, angles),
        },
        {
            "op": "circular_pattern",
            "id": "stator_slot_body_pattern",
            "targetOpId": "stator_slot_body",
            "count": slot_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        },
        {
            "op": "circular_pattern",
            "id": "stator_winding_tip_pattern",
            "targetOpId": "stator_winding_tip",
            "count": slot_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        },
        {
            "op": "circular_pattern",
            "id": "stator_od_mouth_pattern",
            "targetOpId": "stator_od_mouth",
            "count": slot_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        },
    ]

    if witness_count > 0:
        operations.extend(
            [
                {
                    "op": "polar_profile_cut",
                    "id": "stator_witness_groove",
                    "centerAngleDeg": inter_slot_angle_deg,
                    "arcSegments": 6,
                    "throughAll": True,
                    "segments": build_witness_groove_segments(section),
                },
                {
                    "op": "circular_pattern",
                    "id": "stator_witness_groove_pattern",
                    "targetOpId": "stator_witness_groove",
                    "count": witness_count,
                    "fullAngleDeg": 360.0,
                    "axis": "z",
                },
            ]
        )

    return operations


def build_winding_pocket_segments(
    section: StatorLaminationMotorSection,
    angles: dict[str, float],
    winding: dict[str, float],
) -> list[dict[str, Any]]:
    """Legacy monolithic profile retained for inspection only."""
    body_half = angles["bodyHalfDeg"]
    opening_half = angles["openingHalfDeg"]
    yoke = section.stator_yoke_outer_radius_mm
    shoe = angles["shoeBottomRadiusMm"]
    outer = section.stator_outer_radius_mm
    winding_outer = winding["windingOuterRadiusMm"]
    winding_half = winding["windingHalfAtOuterDeg"]

    return [
        {
            "kind": "radial_line",
            "angleDeg": -body_half,
            "startRadiusMm": yoke,
            "endRadiusMm": shoe,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": -body_half,
            "endAngleDeg": body_half,
            "radiusMm": shoe,
        },
        {
            "kind": "polar_chord",
            "startAngleDeg": body_half,
            "startRadiusMm": shoe,
            "endAngleDeg": winding_half,
            "endRadiusMm": winding_outer,
            "tessellationSteps": 4,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": winding_half,
            "endAngleDeg": -winding_half,
            "radiusMm": winding_outer,
        },
        {
            "kind": "polar_chord",
            "startAngleDeg": -winding_half,
            "startRadiusMm": winding_outer,
            "endAngleDeg": opening_half,
            "endRadiusMm": outer,
            "tessellationSteps": 4,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": opening_half,
            "endAngleDeg": -opening_half,
            "radiusMm": outer,
        },
        {
            "kind": "polar_chord",
            "startAngleDeg": -opening_half,
            "startRadiusMm": outer,
            "endAngleDeg": -body_half,
            "endRadiusMm": shoe,
            "tessellationSteps": 4,
        },
        {
            "kind": "radial_line",
            "angleDeg": -body_half,
            "startRadiusMm": shoe,
            "endRadiusMm": yoke,
        },
    ]


def build_coil_construction_circles(
    section: StatorLaminationMotorSection,
    winding: dict[str, float],
) -> list[dict[str, Any]]:
    slot_count = max(3, section.stator_slot_count)
    layer_offset = winding["layerOffsetMm"]
    coil_radius = winding["coilCircleRadiusMm"]
    circles: list[dict[str, Any]] = []

    for slot_index in range(slot_count):
        slot_number = slot_index + 1
        center_angle_deg = slot_index * 360.0 / slot_count
        winding_mid = winding["windingMidRadiusMm"]
        circles.extend(
            [
                {
                    "slotNumber": slot_number,
                    "centerAngleDeg": round(center_angle_deg, 6),
                    "centerRadiusMm": round(winding_mid + layer_offset, 3),
                    "radiusMm": round(coil_radius, 3),
                    "layer": "top",
                },
                {
                    "slotNumber": slot_number,
                    "centerAngleDeg": round(center_angle_deg, 6),
                    "centerRadiusMm": round(winding_mid - layer_offset, 3),
                    "radiusMm": round(coil_radius, 3),
                    "layer": "bottom",
                },
            ]
        )

    return circles


def build_t_slot_segments(section: StatorLaminationMotorSection) -> list[dict[str, Any]]:
    """T-slot void: body at yoke/shoe, undercut flanks, narrowed OD mouth arc.

    Topology mirrors ``StatorFullRingGeometry`` stem/shoe angles with explicit
    straight undercut flanks from the shoe-bottom body corners to the OD mouth.
    """
    angles = compute_slot_angles(section)
    body_half = angles["bodyHalfDeg"]
    opening_half = angles["openingHalfDeg"]
    yoke = section.stator_yoke_outer_radius_mm
    shoe = angles["shoeBottomRadiusMm"]
    outer = section.stator_outer_radius_mm

    return [
        {
            "kind": "radial_line",
            "angleDeg": -body_half,
            "startRadiusMm": yoke,
            "endRadiusMm": shoe,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": -body_half,
            "endAngleDeg": body_half,
            "radiusMm": shoe,
        },
        {
            "kind": "polar_chord",
            "startAngleDeg": body_half,
            "startRadiusMm": shoe,
            "endAngleDeg": opening_half,
            "endRadiusMm": outer,
            "tessellationSteps": 4,
        },
        {
            "kind": "concentric_arc",
            "startAngleDeg": opening_half,
            "endAngleDeg": -opening_half,
            "radiusMm": outer,
        },
        {
            "kind": "polar_chord",
            "startAngleDeg": -opening_half,
            "startRadiusMm": outer,
            "endAngleDeg": -body_half,
            "endRadiusMm": shoe,
            "tessellationSteps": 4,
        },
        {
            "kind": "radial_line",
            "angleDeg": -body_half,
            "startRadiusMm": shoe,
            "endRadiusMm": yoke,
        },
    ]


def build_t_slot_vertices(section: StatorLaminationMotorSection) -> list[dict[str, float]]:
    """Legacy vertex list retained for quick inspection; prefer ``build_t_slot_segments``."""
    angles = compute_slot_angles(section)
    body_half = angles["bodyHalfDeg"]
    opening_half = angles["openingHalfDeg"]
    yoke = section.stator_yoke_outer_radius_mm
    shoe = angles["shoeBottomRadiusMm"]
    outer = section.stator_outer_radius_mm

    return [
        {"angleDeg": -body_half, "radiusMm": yoke},
        {"angleDeg": -body_half, "radiusMm": shoe},
        {"angleDeg": body_half, "radiusMm": shoe},
        {"angleDeg": opening_half, "radiusMm": outer},
        {"angleDeg": -opening_half, "radiusMm": outer},
    ]


def compute_lamination_stack_count(section: StatorLaminationMotorSection, *, for_full_stack: bool = False) -> int:
    if for_full_stack:
        if section.lamination_stack_count > 1:
            return section.lamination_stack_count
        if section.active_stack_length_mm > 0 and section.lamination_sheet_thickness_mm > 0:
            return max(1, int(round(section.active_stack_length_mm / section.lamination_sheet_thickness_mm)))
        return 1
    if section.lamination_stack_count > 0:
        return section.lamination_stack_count
    return 1


def build_stack_layers(section: StatorLaminationMotorSection, active_sheet_count: int) -> list[dict[str, Any]]:
    return [
        {
            "role": "end",
            "sheetCount": section.end_lamination_count_each_end,
            "sheetThicknessMm": section.end_lamination_thickness_mm,
        },
        {
            "role": "active",
            "sheetCount": active_sheet_count,
            "sheetThicknessMm": section.lamination_sheet_thickness_mm,
        },
        {
            "role": "end",
            "sheetCount": section.end_lamination_count_each_end,
            "sheetThicknessMm": section.end_lamination_thickness_mm,
        },
    ]


def compute_total_stack_length_mm(section: StatorLaminationMotorSection, active_sheet_count: int) -> float:
    end_length = 2.0 * section.end_lamination_count_each_end * section.end_lamination_thickness_mm
    active_length = active_sheet_count * section.lamination_sheet_thickness_mm
    return end_length + active_length


def build_geometry_checks(
    section: StatorLaminationMotorSection,
    angles: dict[str, float],
    winding: dict[str, float],
) -> list[dict[str, Any]]:
    slot_count = max(3, section.stator_slot_count)
    inter_slot_angle_deg = 360.0 / slot_count / 2.0
    yoke_mid_radius_mm = (section.stator_yoke_outer_radius_mm + angles["shoeBottomRadiusMm"]) / 2.0
    yoke_probe_radius_mm = section.stator_yoke_outer_radius_mm + 12.0
    tooth_tip_probe_radius_mm = min(
        section.stator_outer_radius_mm - 2.0,
        winding["windingOuterRadiusMm"] + 2.0,
    )
    bore_probe_radius_mm = max(1.0, section.stator_inner_radius_mm - 5.0)
    witness_probe_radius_mm = section.stator_outer_radius_mm - section.lamination_witness_groove_depth_mm / 2.0

    checks: list[dict[str, Any]] = [
        {
            "id": "inter_slot_yoke_solid",
            "kind": "polar_point_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": inter_slot_angle_deg,
            "radiusMm": round(yoke_probe_radius_mm, 3),
            "severity": "error",
            "message": "Inter-slot yoke region must remain solid iron.",
        },
        {
            "id": "tooth_tip_solid",
            "kind": "polar_point_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": inter_slot_angle_deg,
            "radiusMm": round(tooth_tip_probe_radius_mm, 3),
            "severity": "error",
            "message": "Tooth tip between slots must remain solid iron above the winding pocket.",
        },
        {
            "id": "slot_seed_center_void",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(yoke_mid_radius_mm, 3),
            "severity": "error",
            "message": "Slot seed center must cut void through the lamination body.",
        },
        {
            "id": "winding_mid_void",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(winding["windingMidRadiusMm"], 3),
            "severity": "error",
            "message": "Winding mid-radius must lie inside the slot void pocket.",
        },
        {
            "id": "winding_inner_void",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(winding["windingInnerRadiusMm"], 3),
            "severity": "error",
            "message": "Winding inner radius must lie inside slot void, not solid iron.",
        },
        {
            "id": "winding_outer_void",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(winding["windingOuterRadiusMm"], 3),
            "severity": "error",
            "message": "Winding outer radius must lie inside slot void for coil pocket clearance.",
        },
        {
            "id": "bore_air_outside_annulus",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(bore_probe_radius_mm, 3),
            "severity": "error",
            "message": "Inner bore region must remain open air outside the lamination annulus.",
        },
        {
            "id": "od_mouth_void",
            "kind": "polar_point_not_in_solid",
            "centerAngleDeg": 0.0,
            "angleDeg": 0.0,
            "radiusMm": round(section.stator_outer_radius_mm - 0.5, 3),
            "severity": "error",
            "message": "Slot mouth at the outer diameter must remain open void.",
        },
    ]

    if section.lamination_witness_groove_count > 0:
        checks.append(
            {
                "id": "witness_groove_void",
                "kind": "polar_point_not_in_solid",
                "centerAngleDeg": 0.0,
                "angleDeg": inter_slot_angle_deg,
                "radiusMm": round(witness_probe_radius_mm, 3),
                "severity": "error",
                "message": "Lamination witness groove must cut void on the outer diameter.",
            }
        )

    if section.mounting_bolt_count > 0:
        checks.append(
            {
                "id": "mounting_bolt_hole_void",
                "kind": "polar_point_not_in_solid",
                "centerAngleDeg": section.mounting_bolt_angle_offset_deg,
                "angleDeg": 0.0,
                "radiusMm": round(section.mounting_bolt_pcd_radius_mm, 3),
                "severity": "error",
                "message": "Mounting bolt clearance hole must cut void through the yoke lamination.",
            }
        )

    return checks


def build_geometry_ir(
    section: StatorLaminationMotorSection,
    *,
    part_id: str | None = None,
    profile: str = "full_winding_pocket",
    stack_mode: str = "single_sheet",
) -> dict[str, Any]:
    stage_id = section.stage_index
    stack_sheet_count = (
        compute_lamination_stack_count(section, for_full_stack=True)
        if stack_mode == "full_active_stack"
        else 1
    )
    if stack_mode == "full_active_stack":
        resolved_part_id = part_id or f"COMP_STAGE_{stage_id:02d}_STATOR_FULL_RING_LAMINATION_STACK"
    else:
        resolved_part_id = part_id or f"COMP_STAGE_{stage_id:02d}_STATOR_FULL_RING_LAMINATION_SHEET"
    angles = compute_slot_angles(section)
    winding = compute_winding_dimensions(section, angles)
    coil_circles = build_coil_construction_circles(section, winding)

    if profile == "body_only":
        body_half = angles["bodyHalfDeg"]
        shoe = angles["shoeBottomRadiusMm"]
        yoke = section.stator_yoke_outer_radius_mm
        slot_cut: dict[str, Any] = {
            "op": "polar_profile_cut",
            "id": "stator_slot_seed",
            "centerAngleDeg": 0.0,
            "arcSegments": 8,
            "throughAll": True,
            "segments": [
                {"kind": "radial_line", "angleDeg": -body_half, "startRadiusMm": yoke, "endRadiusMm": shoe},
                {"kind": "concentric_arc", "startAngleDeg": -body_half, "endAngleDeg": body_half, "radiusMm": shoe},
                {"kind": "radial_line", "angleDeg": body_half, "startRadiusMm": shoe, "endRadiusMm": yoke},
                {"kind": "concentric_arc", "startAngleDeg": body_half, "endAngleDeg": -body_half, "radiusMm": yoke},
            ],
        }
        profile_note = "Body-only slot profile without T-slot OD mouth or winding pocket extension."
    elif profile == "full_scale_t_slot":
        slot_cut = {
            "op": "polar_profile_cut",
            "id": "stator_slot_seed",
            "centerAngleDeg": 0.0,
            "arcSegments": 8,
            "throughAll": True,
            "segments": build_t_slot_segments(section),
        }
        profile_note = (
            "Full-scale T-slot lamination void with radial body walls, shoe-bottom arc, "
            "undercut flanks, and narrowed OD mouth arc."
        )
    elif profile == "full_winding_pocket":
        slot_operations = build_winding_pocket_operations(section, angles, winding)
        profile_note = (
            "Stacked slot cuts: body wedge, winding tip pocket through winding outer radius, "
            "and narrowed OD mouth arc, plus coil construction circle metadata for seed slot 1."
        )
    else:
        raise ValueError(f"Unsupported profile '{profile}'.")

    outer_diameter = section.stator_outer_radius_mm * 2.0
    half_thickness = section.lamination_sheet_thickness_mm / 2.0

    operations: list[dict[str, Any]] = [
        {
            "op": "annulus_extrude",
            "id": "lamination_annulus",
            "innerRadiusMm": section.stator_inner_radius_mm,
            "outerRadiusMm": section.stator_outer_radius_mm,
            "thicknessMm": section.lamination_sheet_thickness_mm,
            "midPlane": True,
        },
    ]
    if profile == "full_winding_pocket":
        operations.extend(slot_operations)
        operations.extend(build_yoke_duct_operations(section))
        operations.extend(build_mounting_bolt_operations(section))
    else:
        operations.extend([slot_cut, {
            "op": "circular_pattern",
            "id": "stator_slot_pattern",
            "targetOpId": "stator_slot_seed",
            "count": section.stator_slot_count,
            "fullAngleDeg": 360.0,
            "axis": "z",
        }])

    stack_length_mm = compute_total_stack_length_mm(section, stack_sheet_count)
    half_stack = stack_length_mm / 2.0
    half_thickness = section.lamination_sheet_thickness_mm / 2.0
    z_extent = half_stack if stack_mode == "full_active_stack" else half_thickness
    single_sheet_golden_mass_kg = 0.3267
    end_sheet_mass_factor = section.end_lamination_thickness_mm / section.lamination_sheet_thickness_mm
    golden_mass_kg = single_sheet_golden_mass_kg * (
        stack_sheet_count + 2.0 * section.end_lamination_count_each_end * end_sheet_mass_factor
    )

    if stack_mode == "full_active_stack":
        stack_layers = build_stack_layers(section, stack_sheet_count)
        operations.append(
            {
                "op": "lamination_axial_stack",
                "id": "stator_lamination_stack",
                "midPlane": True,
                "stackingFactor": section.stacking_factor,
                "layers": stack_layers,
            }
        )
        profile_note = (
            f"{profile_note} Heterogeneous axial stack: "
            f"{stack_layers[0]['sheetCount']} end + {stack_layers[1]['sheetCount']} active + "
            f"{stack_layers[2]['sheetCount']} end sheets "
            f"({stack_length_mm:.2f} mm total) centered on the machine mid-plane."
        )

    geometry_checks = build_geometry_checks(section, angles, winding)
    if stack_mode == "full_active_stack":
        geometry_checks.append(
            {
                "id": "stack_axial_extent",
                "kind": "bounding_box_within",
                "expectedBoundingBoxMm": {
                    "xMin": -outer_diameter / 2.0,
                    "xMax": outer_diameter / 2.0,
                    "yMin": -outer_diameter / 2.0,
                    "yMax": outer_diameter / 2.0,
                    "zMin": -half_stack * 1.05,
                    "zMax": half_stack * 1.05,
                },
                "toleranceMm": 2.0,
                "severity": "error",
                "message": "Full lamination stack axial extent must match active + end lamination length.",
            }
        )
        if section.laser_exit_radius_mm > 0.0:
            geometry_checks.append(
                {
                    "id": "laser_exit_fillet_radius",
                    "kind": "metric_range",
                    "metric": "laserExitRadiusMm",
                    "min": 0.5,
                    "max": 2.0,
                    "severity": "warning",
                    "message": "Laser exit fillet radius should remain within DFM kerf screen.",
                }
            )

    draft_ir = {
        "schemaVersion": "1.0",
        "partId": resolved_part_id,
        "backend": "build123d",
        "units": {"length": "mm", "angle": "deg"},
        "coordinateSystem": {
            "origin": "machine_center",
            "sketchPlane": "front_xy",
            "extrudeAxis": "z_axial",
            "polarMapping": {
                "x": "radius_times_sin_angle",
                "y": "radius_times_cos_angle",
            },
        },
        "material": {
            "name": "M19 silicon steel lamination",
            "densityKgM3": section.lamination_steel_density_kg_m3,
        },
        "operations": operations,
        "validationHints": {
            "expectedSlotCount": section.stator_slot_count,
            "goldenMassKg": round(golden_mass_kg, 4),
            "goldenMassToleranceFraction": 0.02,
            "boundingBoxMm": {
                "xMin": -outer_diameter / 2.0,
                "xMax": outer_diameter / 2.0,
                "yMin": -outer_diameter / 2.0,
                "yMax": outer_diameter / 2.0,
                "zMin": -z_extent * 1.2,
                "zMax": z_extent * 1.2,
            },
            "computedAnglesDeg": {
                "bodyHalf": round(angles["bodyHalfDeg"], 3),
                "openingHalf": round(angles["openingHalfDeg"], 3),
                "bodyFull": round(angles["bodyFullDeg"], 3),
                "mouthFull": round(angles["mouthFullDeg"], 3),
                "stemHalf": round(angles["stemHalfDeg"], 3),
                "shoeHalf": round(angles["shoeHalfDeg"], 3),
                "windingHalfAtOuter": round(winding["windingHalfAtOuterDeg"], 3),
            },
        },
        "geometryChecks": geometry_checks,
    }

    cross_section = analyze_cross_section(
        draft_ir,
        slot_count=section.stator_slot_count,
        yoke_outer_radius_mm=section.stator_yoke_outer_radius_mm,
        gap_flux_density_t=0.35,
        poles=2,
        active_stack_length_mm=section.active_stack_length_mm,
        stacking_factor=section.stacking_factor,
        air_gap_radius_mm=section.stator_outer_radius_mm + 1.0,
        tooth_tip_width_mm=section.stator_tooth_tip_width_mm,
    )
    geometry_checks.extend(
        [
            {
                "id": "b_tooth_flux_density",
                "kind": "metric_range",
                "metric": "bToothFluxDensityT",
                "max": 1.70,
                "severity": "error",
                "message": "IR-replayed tooth flux density must remain below TF-CALC-000036 limit.",
            },
            {
                "id": "b_yoke_flux_density",
                "kind": "metric_range",
                "metric": "bYokeFluxDensityT",
                "max": 1.60,
                "severity": "error",
                "message": "IR-replayed yoke flux density must remain below TF-CALC-000036 limit.",
            },
        ]
    )
    draft_ir["geometryChecks"] = geometry_checks

    return {
        **draft_ir,
        "provenance": {
            "generator": "turboforge_geometry.generators.stator_lamination_full_scale",
            "profile": profile,
            "stackMode": stack_mode,
            "sourceRequest": section.source_request_path,
            "notes": profile_note,
            "laminationStack": {
                "sheetCount": stack_sheet_count,
                "sheetThicknessMm": section.lamination_sheet_thickness_mm,
                "stackLengthMm": round(stack_length_mm, 3),
                "activeStackLengthMm": section.active_stack_length_mm,
                "stackingFactor": section.stacking_factor,
                "singleSheetGoldenMassKg": single_sheet_golden_mass_kg,
                "endLaminationCountEachEnd": section.end_lamination_count_each_end,
                "endLaminationThicknessMm": section.end_lamination_thickness_mm,
                "layers": build_stack_layers(section, stack_sheet_count) if stack_mode == "full_active_stack" else [],
            },
            "laserExitRadiusMm": section.laser_exit_radius_mm,
            "scrapExitRadiusMm": section.scrap_exit_radius_mm,
            "crossSectionAnalysis": cross_section,
            "coilConstructionCircles": coil_circles,
            "coilConstructionCircleCount": len(coil_circles),
            "demoReferenceScale": "1/10",
            "demoReferenceMassKg": 0.047,
            "windingDimensionsMm": {
                "tangentialWidth": round(winding["windingTangentialWidthMm"], 3),
                "radialDepth": round(winding["windingRadialDepthMm"], 3),
                "innerRadius": round(winding["windingInnerRadiusMm"], 3),
                "outerRadius": round(winding["windingOuterRadiusMm"], 3),
                "midRadius": round(winding["windingMidRadiusMm"], 3),
            },
            "coolingDucts": {
                "count": section.yoke_duct_count,
                "diameterMm": section.yoke_duct_diameter_mm,
                "landRadiusMm": round(
                    min(
                        (section.stator_inner_radius_mm + section.stator_yoke_outer_radius_mm) / 2.0,
                        section.stator_yoke_outer_radius_mm - section.yoke_duct_diameter_mm / 2.0 - 1.0,
                    ),
                    3,
                ),
                "region": "yoke_only",
                "authority": "TF-CALC-000039",
            },
            "mountingBolts": {
                "count": section.mounting_bolt_count,
                "size": section.mounting_bolt_size,
                "pcdRadiusMm": round(section.mounting_bolt_pcd_radius_mm, 3),
                "clearanceHoleDiameterMm": round(section.mounting_bolt_clearance_hole_diameter_mm, 3),
                "angleOffsetDeg": round(section.mounting_bolt_angle_offset_deg, 3),
                "anglesDeg": [round(angle, 3) for angle in mounting_bolt_angles_deg(section)],
                "region": "yoke_only",
                "authority": "TF-CALC-000041",
            },
        },
    }


def write_geometry_ir(document: dict[str, Any], output_path: Path) -> Path:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(document, indent=2) + "\n", encoding="utf-8")
    return output_path


def load_motor_section_request(path: Path) -> StatorLaminationMotorSection:
    payload = json.loads(path.read_text(encoding="utf-8"))
    section = StatorLaminationMotorSection.from_motor_section_json(payload)
    return StatorLaminationMotorSection(
        **{**section.__dict__, "source_request_path": str(path.resolve())}
    )
