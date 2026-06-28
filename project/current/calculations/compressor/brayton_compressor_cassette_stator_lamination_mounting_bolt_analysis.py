"""Generate cassette stator lamination mounting bolt-hole analysis (TF-CALC-000041).

Conceptual mechanical screen for through-bolts clamping the laminated yoke stack
to the stationary support spine / carrier. Not FEA, not a vendor bolting standard,
not CAD release.
"""

from __future__ import annotations

import argparse
import math
import sys
from dataclasses import dataclass
from pathlib import Path

from cassette_motor_topology import RadialMotorEnvelope, TopologyViolationError, assert_inverted_motor_topology


@dataclass(frozen=True)
class MountingBasis:
    serial: str = "TF-CALC-000041"
    source_spec: str = "TF-SPEC-000009"
    source_motor_section: str = "TF-CALC-000035"
    source_cooling: str = "TF-CALC-000039"
    source_geometry_ir: str = "TF-CALC-000040"
    line_voltage_kv: float = 4.16
    stator_inner_radius_mm: float = 110.0
    stator_yoke_outer_radius_mm: float = 188.0
    stator_outer_radius_mm: float = 250.0
    rotor_inner_radius_mm: float = 252.0
    service_bore_radius_mm: float = 110.0
    active_stack_length_mm: float = 95.0
    end_lamination_count_each_end: int = 5
    end_lamination_thickness_mm: float = 0.5
    lamination_sheet_thickness_mm: float = 0.35
    stacking_factor: float = 0.95
    stator_lamination_mass_kg: float = 66.7
    stator_section_mass_kg: float = 128.0
    stator_support_mass_kg: float = 18.0
    yoke_duct_count: int = 6
    yoke_duct_diameter_mm: float = 8.0
    yoke_duct_land_radius_mm: float = 149.0
    yoke_duct_first_angle_deg: float = 0.0
    winding_inner_radius_mm: float = 194.0
    bolt_count: int = 6
    bolt_angle_offset_from_duct_deg: float = 30.0
    bolt_pcd_radius_mm: float = 135.0
    bolt_size: str = "M12"
    bolt_nominal_diameter_mm: float = 12.0
    lamination_clearance_hole_diameter_mm: float = 13.5
    end_plate_clearance_hole_diameter_mm: float = 13.5
    min_edge_to_duct_mm: float = 6.0
    min_edge_to_bore_mm: float = 12.0
    min_edge_to_yoke_outer_mm: float = 10.0
    min_creepage_to_winding_mm: float = 25.0
    bolt_grade: str = "8.8"
    bolt_preload_kn_each: float = 2.5
    handling_load_factor: float = 3.0
    vibration_load_factor: float = 1.5
    lamination_bearing_allowable_mpa: float = 80.0
    coolant_path: str = "inter-lamination axial yoke ducts and end-plate manifolds"

    @property
    def total_stack_length_mm(self) -> float:
        return (
            self.active_stack_length_mm
            + 2.0 * self.end_lamination_count_each_end * self.end_lamination_thickness_mm
        )

    @property
    def sheet_count(self) -> int:
        active_sheets = max(1, round(self.active_stack_length_mm / self.lamination_sheet_thickness_mm))
        return active_sheets + 2 * self.end_lamination_count_each_end

    @property
    def yoke_radial_depth_mm(self) -> float:
        return self.stator_yoke_outer_radius_mm - self.stator_inner_radius_mm


@dataclass(frozen=True)
class BoltSite:
    index: int
    angle_deg: float
    pcd_radius_mm: float
    nearest_duct_angle_deg: float
    center_to_duct_center_mm: float
    edge_to_duct_mm: float
    edge_to_bore_mm: float
    edge_to_yoke_outer_mm: float
    creepage_to_winding_mm: float


@dataclass(frozen=True)
class MountingResult:
    bolt_sites: tuple[BoltSite, ...]
    min_edge_to_duct_mm: float
    min_edge_to_bore_mm: float
    min_edge_to_yoke_outer_mm: float
    min_creepage_to_winding_mm: float
    gravity_total_n: float
    handling_total_n: float
    preload_total_kn: float
    service_tension_per_bolt_n: float
    lamination_bearing_stress_mpa: float
    clamp_pressure_on_yoke_mpa: float
    bolt_tensile_utilization: float
    pattern_pass: bool
    load_pass: bool
    electrical_pass: bool


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join(["---"] * len(headers)) + " |",
    ]
    for row in rows:
        lines.append("| " + " | ".join(row) + " |")
    return "\n".join(lines)


def polar_xy(radius_mm: float, angle_deg: float) -> tuple[float, float]:
    theta = math.radians(angle_deg)
    return radius_mm * math.sin(theta), radius_mm * math.cos(theta)


def validate_topology(basis: MountingBasis) -> None:
    assert_inverted_motor_topology(
        RadialMotorEnvelope(
            stator_inner_radius_mm=basis.stator_inner_radius_mm,
            stator_outer_radius_mm=basis.stator_outer_radius_mm,
            rotor_inner_radius_mm=basis.rotor_inner_radius_mm,
            coolant_path=basis.coolant_path,
        )
    )
    if basis.bolt_pcd_radius_mm + basis.lamination_clearance_hole_diameter_mm / 2.0 > basis.stator_yoke_outer_radius_mm - basis.min_edge_to_yoke_outer_mm:
        raise TopologyViolationError(
            "TF-CALC-000041: bolt holes must remain in the yoke region, not the tooth/slot band or air-gap face."
        )
    if basis.bolt_pcd_radius_mm - basis.lamination_clearance_hole_diameter_mm / 2.0 < basis.service_bore_radius_mm + basis.min_edge_to_bore_mm:
        raise TopologyViolationError(
            "TF-CALC-000041: bolt holes encroach on the service bore / support spine clearance."
        )


def duct_angles(basis: MountingBasis) -> list[float]:
    step = 360.0 / basis.yoke_duct_count
    return [basis.yoke_duct_first_angle_deg + step * index for index in range(basis.yoke_duct_count)]


def bolt_angles(basis: MountingBasis) -> list[float]:
    step = 360.0 / basis.bolt_count
    offset = basis.bolt_angle_offset_from_duct_deg
    return [offset + step * index for index in range(basis.bolt_count)]


def center_distance_mm(r1: float, a1: float, r2: float, a2: float) -> float:
    x1, y1 = polar_xy(r1, a1)
    x2, y2 = polar_xy(r2, a2)
    return math.hypot(x1 - x2, y1 - y2)


def nearest_duct(basis: MountingBasis, bolt_angle_deg: float) -> tuple[float, float]:
    best_angle = duct_angles(basis)[0]
    best_distance = float("inf")
    for duct_angle in duct_angles(basis):
        distance = center_distance_mm(
            basis.bolt_pcd_radius_mm,
            bolt_angle_deg,
            basis.yoke_duct_land_radius_mm,
            duct_angle,
        )
        if distance < best_distance:
            best_distance = distance
            best_angle = duct_angle
    return best_angle, best_distance


def analyze_bolt_sites(basis: MountingBasis) -> tuple[BoltSite, ...]:
    hole_radius = basis.lamination_clearance_hole_diameter_mm / 2.0
    duct_radius = basis.yoke_duct_diameter_mm / 2.0
    sites: list[BoltSite] = []
    for index, angle in enumerate(bolt_angles(basis), start=1):
        duct_angle, duct_distance = nearest_duct(basis, angle)
        edge_to_duct = duct_distance - hole_radius - duct_radius
        edge_to_bore = basis.bolt_pcd_radius_mm - hole_radius - basis.service_bore_radius_mm
        edge_to_yoke_outer = basis.stator_yoke_outer_radius_mm - basis.bolt_pcd_radius_mm - hole_radius
        creepage = basis.winding_inner_radius_mm - (basis.bolt_pcd_radius_mm + hole_radius)
        sites.append(
            BoltSite(
                index=index,
                angle_deg=angle,
                pcd_radius_mm=basis.bolt_pcd_radius_mm,
                nearest_duct_angle_deg=duct_angle,
                center_to_duct_center_mm=duct_distance,
                edge_to_duct_mm=edge_to_duct,
                edge_to_bore_mm=edge_to_bore,
                edge_to_yoke_outer_mm=edge_to_yoke_outer,
                creepage_to_winding_mm=creepage,
            )
        )
    return tuple(sites)


def m12_proof_load_kn() -> float:
    return 57.0


def compute_result(basis: MountingBasis) -> MountingResult:
    sites = analyze_bolt_sites(basis)
    gravity_total = basis.stator_section_mass_kg * 9.80665
    handling_total = gravity_total * basis.handling_load_factor
    preload_total = basis.bolt_preload_kn_each * basis.bolt_count
    service_tension_per_bolt = (
        basis.bolt_preload_kn_each * 1000.0
        + handling_total / basis.bolt_count * basis.vibration_load_factor
    )
    bearing_length_m = basis.total_stack_length_mm / 1000.0 * basis.stacking_factor
    bearing_area_m2 = basis.bolt_nominal_diameter_mm / 1000.0 * bearing_length_m
    lamination_bearing_stress_mpa = service_tension_per_bolt / max(bearing_area_m2, 1.0e-9) / 1.0e6
    yoke_annulus_area_m2 = math.pi * (
        (basis.stator_yoke_outer_radius_mm / 1000.0) ** 2
        - (basis.stator_inner_radius_mm / 1000.0) ** 2
    )
    clamp_pressure_on_yoke = preload_total * 1000.0 / max(yoke_annulus_area_m2, 1.0e-9) / 1.0e6
    bolt_tensile_utilization = service_tension_per_bolt / (m12_proof_load_kn() * 1000.0)

    min_edge_to_duct = min(site.edge_to_duct_mm for site in sites)
    min_edge_to_bore = min(site.edge_to_bore_mm for site in sites)
    min_edge_to_yoke_outer = min(site.edge_to_yoke_outer_mm for site in sites)
    min_creepage = min(site.creepage_to_winding_mm for site in sites)

    pattern_pass = (
        min_edge_to_duct >= basis.min_edge_to_duct_mm
        and min_edge_to_bore >= basis.min_edge_to_bore_mm
        and min_edge_to_yoke_outer >= basis.min_edge_to_yoke_outer_mm
    )
    load_pass = (
        lamination_bearing_stress_mpa <= basis.lamination_bearing_allowable_mpa
        and bolt_tensile_utilization <= 0.65
        and clamp_pressure_on_yoke >= 0.05
        and clamp_pressure_on_yoke <= 0.35
    )
    electrical_pass = min_creepage >= basis.min_creepage_to_winding_mm

    return MountingResult(
        bolt_sites=sites,
        min_edge_to_duct_mm=min_edge_to_duct,
        min_edge_to_bore_mm=min_edge_to_bore,
        min_edge_to_yoke_outer_mm=min_edge_to_yoke_outer,
        min_creepage_to_winding_mm=min_creepage,
        gravity_total_n=gravity_total,
        handling_total_n=handling_total,
        preload_total_kn=preload_total,
        service_tension_per_bolt_n=service_tension_per_bolt,
        lamination_bearing_stress_mpa=lamination_bearing_stress_mpa,
        clamp_pressure_on_yoke_mpa=clamp_pressure_on_yoke,
        bolt_tensile_utilization=bolt_tensile_utilization,
        pattern_pass=pattern_pass,
        load_pass=load_pass,
        electrical_pass=electrical_pass,
    )


def site_rows(sites: tuple[BoltSite, ...]) -> list[list[str]]:
    return [
        [
            f"`B{site.index}`",
            f"`{site.angle_deg:.0f}°`",
            f"`{site.pcd_radius_mm:.1f} mm`",
            f"`{site.nearest_duct_angle_deg:.0f}°`",
            f"`{site.edge_to_duct_mm:.1f} mm`",
            f"`{site.edge_to_bore_mm:.1f} mm`",
            f"`{site.edge_to_yoke_outer_mm:.1f} mm`",
            f"`{site.creepage_to_winding_mm:.1f} mm`",
        ]
        for site in sites
    ]


def render_markdown(basis: MountingBasis | None = None, result: MountingResult | None = None) -> str:
    basis = basis or MountingBasis()
    result = result or compute_result(basis)
    return f"""# Brayton Compressor Cassette Stator Lamination Mounting Bolt Analysis

> **Record status: active go-forward.** Through-bolt pattern and lamination hole screen for clamping the stationary stator stack to the support spine / carrier.


Serial: `{basis.serial}`
Status: `ready-for-review`
Source artifacts: `{basis.source_spec}`, `{basis.source_motor_section}`, `{basis.source_cooling}`, `{basis.source_geometry_ir}`
Required invariants: `TF-INV-000001`, `TF-INV-000002`

## Purpose

This artifact closes the first conceptual basis for **mounting bolts passing through the laminated yoke region** of the cassette Stage 01 stator. The bolts clamp the lamination stack between end plates against the stationary support spine / stator carrier.

**Bolts remain in the yoke annulus only** (`{basis.stator_inner_radius_mm:.0f}`–`{basis.stator_yoke_outer_radius_mm:.0f} mm` radius). No through-holes are placed in the tooth/slot band or at the air-gap face (`TF-INV-000001`).

## Boundary

- Conceptual mechanical screen only — not FEA, not ASME/API bolting design, not lamination punch tooling release.
- Assumes clearance holes in every lamination sheet, with load carried through steel end plates and insulating bushings/washers at `{basis.line_voltage_kv:.2f} kV`.
- Does not size the support spine, carrier ring, or curvic/cassette flange bolting (separate module-interface work).

## Mounting Concept

```text
stationary support spine / stator carrier (inner bore side)
  ↔ [end plate] ↔ laminated yoke stack (clearance holes) ↔ [end plate]
  ↔ through-bolts ({basis.bolt_count} × {basis.bolt_size}) with insulating bushings
  ↔ nuts / jack-screws on carrier side
```

Axial extent:

```text
total laminated stack: {basis.total_stack_length_mm:.1f} mm
  = {basis.end_lamination_count_each_end} end sheets @ {basis.end_lamination_thickness_mm:.1f} mm
  + active sheets (~{basis.sheet_count - 2 * basis.end_lamination_count_each_end} @ {basis.lamination_sheet_thickness_mm:.2f} mm)
  + {basis.end_lamination_count_each_end} end sheets
```

## Geometry Basis

| Quantity | Value |
| --- | --- |
| Service bore / stator inner radius | `{basis.service_bore_radius_mm:.1f} mm` |
| Yoke outer radius | `{basis.stator_yoke_outer_radius_mm:.1f} mm` |
| Stator OD (air-gap face) | `{basis.stator_outer_radius_mm:.1f} mm` |
| Yoke cooling ducts | `{basis.yoke_duct_count}` × `Ø{basis.yoke_duct_diameter_mm:.1f} mm` @ `{basis.yoke_duct_land_radius_mm:.1f} mm` |
| Winding inner radius | `{basis.winding_inner_radius_mm:.1f} mm` |
| Stator lamination mass | `{basis.stator_lamination_mass_kg:.1f} kg` |
| Stator section total mass | `{basis.stator_section_mass_kg:.1f} kg` |

## Selected Bolt Pattern

Leading concept: **`{basis.bolt_count}` through-bolts** on **`R = {basis.bolt_pcd_radius_mm:.1f} mm` PCD**, angularly staggered **`{basis.bolt_angle_offset_from_duct_deg:.0f}°`** from the `{basis.yoke_duct_count}` yoke duct centers so bolt holes do not intersect duct voids.

| Parameter | Value |
| --- | --- |
| Bolt size | `{basis.bolt_size}` (`{basis.bolt_grade}`) |
| Lamination clearance hole | `Ø{basis.lamination_clearance_hole_diameter_mm:.1f} mm` |
| End-plate clearance hole | `Ø{basis.end_plate_clearance_hole_diameter_mm:.1f} mm` |
| Target preload / bolt | `{basis.bolt_preload_kn_each:.1f} kN` |
| Minimum edge to duct | `{basis.min_edge_to_duct_mm:.1f} mm` required |
| Minimum edge to bore | `{basis.min_edge_to_bore_mm:.1f} mm` required |
| Minimum edge to yoke outer | `{basis.min_edge_to_yoke_outer_mm:.1f} mm` required |
| Minimum creepage to winding | `{basis.min_creepage_to_winding_mm:.1f} mm` required |

### Per-bolt placement screen

{md_table(["Bolt", "Angle", "PCD radius", "Nearest duct", "Edge→duct", "Edge→bore", "Edge→yoke OD", "Creepage→winding"], site_rows(result.bolt_sites))}

## Load Screen

| Case | Value |
| --- | --- |
| Stator section weight | `{result.gravity_total_n / 1000.0:.2f} kN` |
| Handling case (`×{basis.handling_load_factor:.1f}`) | `{result.handling_total_n / 1000.0:.2f} kN` |
| Total clamp preload | `{result.preload_total_kn:.1f} kN` |
| Service tension / bolt (preload + handling × vibration) | `{result.service_tension_per_bolt_n / 1000.0:.2f} kN` |
| Lamination bearing stress (nominal dia × stacked iron length) | `{result.lamination_bearing_stress_mpa:.1f} MPa` |
| Yoke annulus clamp pressure from preload | `{result.clamp_pressure_on_yoke_mpa:.2f} MPa` |
| Bolt tensile utilization vs M12 proof | `{result.bolt_tensile_utilization * 100.0:.0f}%` |

Preload band target on yoke iron annulus: **`0.05–0.35 MPa`** average pressure to keep laminations seated without over-compressing duct lands.

## Electrical / Isolation Screen

- Through-bolts must use **insulating bushings and washers** so steel hardware does not short laminations or provide a `{basis.line_voltage_kv:.2f} kV` flash path to the support spine.
- Minimum metal-to-metal creepage from hole edge to winding pack inner radius: **`{result.min_creepage_to_winding_mm:.1f} mm`** (limit `{basis.min_creepage_to_winding_mm:.1f} mm` placeholder).
- **No helium path** through bolt clearance gaps — sealant or sealed end-plate joints required at stack ends (`TF-INV-000002`).

## Gates

| Gate | Result |
| --- | --- |
| Bolt pattern clears yoke ducts, bore, and yoke OD | {"pass" if result.pattern_pass else "fail"} |
| Lamination bearing + bolt tensile + preload band | {"pass" if result.load_pass else "review"} |
| Creepage / isolation placeholder | {"pass" if result.electrical_pass else "review"} |
| No holes in tooth/slot / air-gap band | pass (by placement rule) |

## Explicit Exclusions

- Lamination punch / laser nest and burr control
- End-plate solid CAD and jack-screw detail
- Thread engagement in carrier material
- Torque–tension procedure and thermal preload loss
- FEA of duct-land stress concentration at hole edge

## Required Next Work

- Add `mountingBolts` provenance and aligned clearance holes to lamination Geometry IR (yoke region only). **Done** — see `stator_mounting_bolt_hole` in full-stack Geometry IR.
- Release end-plate / clamp-ring solids tying into `{basis.source_cooling}` duct manifolds.
- FEA spot check on yoke ligament between bolt hole and nearest duct.
- Couple to stator carrier / support spine CAD when that module opens.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-stator-lamination-mounting-bolt-analysis.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    basis = MountingBasis()
    try:
        validate_topology(basis)
    except TopologyViolationError as exc:
        print(f"TF-CALC-000041 topology gate failed:\n{exc}", file=sys.stderr)
        return 2
    write_report(args.output)
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
