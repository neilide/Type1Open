"""Generate full-scale cassette stator lamination Geometry IR."""

from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True)
class StatorLaminationMotorSection:
    stage_index: int = 1
    stator_inner_radius_mm: float = 110.0
    stator_outer_radius_mm: float = 250.0
    stator_slot_count: int = 36
    stator_yoke_outer_radius_mm: float = 188.0
    stator_tooth_stem_width_mm: float = 17.0
    stator_tooth_shoe_width_mm: float = 30.0
    stator_tooth_shoe_depth_mm: float = 8.0
    stator_slot_opening_width_mm: float = 9.5
    lamination_sheet_thickness_mm: float = 0.35
    lamination_steel_density_kg_m3: float = 7850.0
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
            stator_tooth_stem_width_mm=float(section["stator_tooth_stem_width_mm"]),
            stator_tooth_shoe_width_mm=float(section["stator_tooth_shoe_width_mm"]),
            stator_tooth_shoe_depth_mm=float(section["stator_tooth_shoe_depth_mm"]),
            stator_slot_opening_width_mm=float(section["stator_slot_opening_width_mm"]),
            lamination_sheet_thickness_mm=float(
                section.get("lamination_sheet_thickness_mm", section.get("lamination_witness_groove_depth_mm", 0.35))
            ),
        )


def _deg(value_rad: float) -> float:
    return value_rad * 180.0 / math.pi


def compute_slot_angles(section: StatorLaminationMotorSection) -> dict[str, float]:
    slot_count = max(3, section.stator_slot_count)
    slot_pitch_mm = 2.0 * math.pi * section.stator_yoke_outer_radius_mm / slot_count
    slot_body_width_mm = max(1.0, slot_pitch_mm - section.stator_tooth_stem_width_mm)
    body_half_rad = math.atan2(slot_body_width_mm / 2.0, section.stator_yoke_outer_radius_mm)
    opening_half_rad = math.atan2(section.stator_slot_opening_width_mm / 2.0, section.stator_outer_radius_mm)
    shoe_bottom_mm = section.stator_outer_radius_mm - section.stator_tooth_shoe_depth_mm
    return {
        "slotPitchMm": slot_pitch_mm,
        "slotBodyWidthMm": slot_body_width_mm,
        "bodyHalfDeg": _deg(body_half_rad),
        "openingHalfDeg": _deg(opening_half_rad),
        "shoeBottomRadiusMm": shoe_bottom_mm,
    }


def build_t_slot_vertices(section: StatorLaminationMotorSection) -> list[dict[str, float]]:
    """Closed T-slot void profile relative to seed slot center angle 0."""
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


def build_geometry_ir(
    section: StatorLaminationMotorSection,
    *,
    part_id: str | None = None,
    profile: str = "full_scale_t_slot",
) -> dict[str, Any]:
    stage_id = section.stage_index
    resolved_part_id = part_id or f"COMP_STAGE_{stage_id:02d}_STATOR_FULL_RING_LAMINATION_SHEET"
    angles = compute_slot_angles(section)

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
        profile_note = "Body-only slot profile without T-slot OD mouth."
    elif profile == "full_scale_t_slot":
        slot_cut = {
            "op": "polar_profile_cut",
            "id": "stator_slot_seed",
            "centerAngleDeg": 0.0,
            "throughAll": True,
            "vertices": build_t_slot_vertices(section),
        }
        profile_note = (
            "Full-scale T-slot lamination void with body width at yoke/shoe and narrowed OD mouth opening."
        )
    else:
        raise ValueError(f"Unsupported profile '{profile}'.")

    outer_diameter = section.stator_outer_radius_mm * 2.0
    half_thickness = section.lamination_sheet_thickness_mm / 2.0

    return {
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
        "operations": [
            {
                "op": "annulus_extrude",
                "id": "lamination_annulus",
                "innerRadiusMm": section.stator_inner_radius_mm,
                "outerRadiusMm": section.stator_outer_radius_mm,
                "thicknessMm": section.lamination_sheet_thickness_mm,
                "midPlane": True,
            },
            slot_cut,
            {
                "op": "circular_pattern",
                "id": "stator_slot_pattern",
                "targetOpId": "stator_slot_seed",
                "count": section.stator_slot_count,
                "fullAngleDeg": 360.0,
                "axis": "z",
            },
        ],
        "validationHints": {
            "expectedSlotCount": section.stator_slot_count,
            "referenceDemoScale": "1/10",
            "referenceDemoMassKg": 0.047,
            "boundingBoxMm": {
                "xMin": -outer_diameter / 2.0,
                "xMax": outer_diameter / 2.0,
                "yMin": -outer_diameter / 2.0,
                "yMax": outer_diameter / 2.0,
                "zMin": -half_thickness * 1.2,
                "zMax": half_thickness * 1.2,
            },
            "computedAnglesDeg": {
                "bodyHalf": round(angles["bodyHalfDeg"], 3),
                "openingHalf": round(angles["openingHalfDeg"], 3),
            },
        },
        "provenance": {
            "generator": "turboforge_geometry.generators.stator_lamination_full_scale",
            "profile": profile,
            "sourceRequest": section.source_request_path,
            "notes": profile_note,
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
