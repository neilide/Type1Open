from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


SERIAL = "TF-CALC-000026"
RPM = 3600.0
STAGE_COUNT = 12
TOTAL_SPECIFIC_WORK_KJ_KG = 1801.0
ANNULUS_SCALE = 0.85
INLET_VDOT_M3_S = 81.2
EXHAUST_VDOT_M3_S = 127.2
NOMINAL_POWER_MWE = 330.0


@dataclass(frozen=True)
class Stage:
    number: int
    tip_diameter_m: float
    annulus_area_m2: float
    blade_count: int
    vane_count: int
    chord_mm: float

    @property
    def hub_diameter_m(self) -> float:
        return math.sqrt(self.tip_diameter_m**2 - 4.0 * self.annulus_area_m2 / math.pi)

    @property
    def blade_height_m(self) -> float:
        return (self.tip_diameter_m - self.hub_diameter_m) / 2.0

    @property
    def mean_diameter_m(self) -> float:
        return (self.tip_diameter_m + self.hub_diameter_m) / 2.0

    @property
    def mean_pitch_mm(self) -> float:
        return math.pi * self.mean_diameter_m / self.blade_count * 1000.0

    @property
    def solidity(self) -> float:
        return self.chord_mm / self.mean_pitch_mm

    @property
    def tip_speed_m_s(self) -> float:
        return math.pi * self.tip_diameter_m * RPM / 60.0

    @property
    def mean_speed_m_s(self) -> float:
        return math.pi * self.mean_diameter_m * RPM / 60.0

    @property
    def volumetric_flow_m3_s(self) -> float:
        if STAGE_COUNT == 1:
            return INLET_VDOT_M3_S
        fraction = (self.number - 1) / (STAGE_COUNT - 1)
        return INLET_VDOT_M3_S + fraction * (EXHAUST_VDOT_M3_S - INLET_VDOT_M3_S)

    @property
    def axial_velocity_m_s(self) -> float:
        return self.volumetric_flow_m3_s / self.annulus_area_m2

    @property
    def work_kj_kg(self) -> float:
        return TOTAL_SPECIFIC_WORK_KJ_KG / STAGE_COUNT

    @property
    def flow_coefficient(self) -> float:
        return self.axial_velocity_m_s / self.mean_speed_m_s

    @property
    def loading_coefficient(self) -> float:
        return self.work_kj_kg * 1000.0 / (self.mean_speed_m_s**2)

    @property
    def swirl_change_m_s(self) -> float:
        return self.work_kj_kg * 1000.0 / self.mean_speed_m_s

    @property
    def turning_proxy_deg(self) -> float:
        return math.degrees(math.atan((self.swirl_change_m_s / 2.0) / self.axial_velocity_m_s))


def linspace(start: float, end: float, count: int) -> list[float]:
    return [start + (end - start) * i / (count - 1) for i in range(count)]


def stage_group(number: int) -> tuple[int, int, float]:
    if number <= 3:
        return 92, 92, 80.0
    if number <= 6:
        return 100, 100, 85.0
    if number <= 9:
        return 108, 108, 90.0
    return 116, 116, 95.0


def make_stages() -> list[Stage]:
    tip_diameters = linspace(2.05, 2.20, STAGE_COUNT)
    # Scale the previous 9-stage annulus band (1.44-2.03 m2) to the recommended 0.85x corridor.
    annulus_areas = [area * ANNULUS_SCALE for area in linspace(1.44, 2.03, STAGE_COUNT)]
    stages: list[Stage] = []
    for index, (tip, area) in enumerate(zip(tip_diameters, annulus_areas), start=1):
        blades, vanes, chord = stage_group(index)
        stages.append(Stage(index, tip, area, blades, vanes, chord))
    return stages


def row(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def make_report() -> str:
    stages = make_stages()
    total_blades = sum(stage.blade_count for stage in stages)
    total_vanes = sum(stage.vane_count for stage in stages)
    active_stack_m = STAGE_COUNT * 0.25
    omega = 2.0 * math.pi * RPM / 60.0
    nominal_torque_kn_m = NOMINAL_POWER_MWE * 1e6 / omega / 1000.0
    effective_mass_kg = 82_000.0
    rg_m = 0.70
    inertia = effective_mass_kg * rg_m**2
    stored_energy_gj = 0.5 * inertia * omega**2 / 1e9

    lines: list[str] = [
        "# Brayton Turbine 12-Stage Geometry Baseline",
        "",
        f"Serial: `{SERIAL}`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000008`, `TF-CALC-000014`, `TF-CALC-000016`, `TF-CALC-000020`, `TF-CALC-000021`",
        "",
        "## Table Of Contents",
        "",
        "- [Purpose](#purpose)",
        "- [Boundary](#boundary)",
        "- [Selected Corridor](#selected-corridor)",
        "- [Annulus And Blade Geometry](#annulus-and-blade-geometry)",
        "- [Velocity Triangle Check](#velocity-triangle-check)",
        "- [Blade And Vane Counts](#blade-and-vane-counts)",
        "- [Rotor And Casing Envelope Update](#rotor-and-casing-envelope-update)",
        "- [Comparison To Previous 9-Stage Placeholder](#comparison-to-previous-9-stage-placeholder)",
        "- [Finding](#finding)",
        "- [Required Follow-On Work](#required-follow-on-work)",
        "",
        "## Purpose",
        "",
        "This report reruns the turbine blade/stator, rotor, and casing geometry around the `12` stage / `0.85x` annulus corridor recommended by `TF-CALC-000021`.",
        "",
        "The goal is to convert the variant recommendation into the active conceptual geometry baseline for the next turbine map, airfoil, rotor-dynamic, casing, and CAD-envelope passes.",
        "",
        "This report is not a build-ready turbine design, airfoil design, blade stress model, rotor design, casing pressure-boundary design, generator design, safety case, licensing basis, or operating procedure.",
        "",
        "## Boundary",
        "",
        "This report may define public-safe conceptual placeholders for annulus geometry, row counts, pitch, chord, solidity, flow coefficient, loading, rotor envelope, casing envelope, and follow-on geometry requirements.",
        "",
        "This report must not define detailed airfoil coordinates, exact metal angles, cooling passages, root attachments, material allowables, stress limits, manufacturing drawings, controlled vendor data, or regulated operating procedures.",
        "",
        "## Selected Corridor",
        "",
        row(["Field", "Selected 12-Stage Baseline"]),
        row(["---", "---:"]),
        row(["Turbine-generator train count", "`3 normally online`"]),
        row(["Turbine speed", "`3600 RPM`"]),
        row(["Generator coupling", "`direct 60 Hz two-pole generator placeholder`"]),
        row(["Stage count", f"`{STAGE_COUNT} axial stages`"]),
        row(["Annulus scale", "`0.85x` relative to previous generous 9-stage annulus"]),
        row(["Tip diameter range", "`2.05-2.20 m`"]),
        row(["Active aerodynamic stack length", f"`{active_stack_m:.2f} m`"]),
        row(["Nominal gross power per train", "`~330 MWe`"]),
        row(["Nominal turbine exhaust basis", "`~1250 K`"]),
        "",
        "The rerun preserves the direct-speed generator architecture and tip-diameter class while raising hub diameter to tighten the flowpath.",
        "",
        "## Annulus And Blade Geometry",
        "",
        row([
            "Stage",
            "Tip Diameter",
            "Hub Diameter",
            "Blade Height",
            "Annulus Area",
            "Axial Velocity",
            "Blade Count",
            "Vane Count",
            "Chord",
            "Solidity",
        ]),
        row(["---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:"]),
    ]

    for stage in stages:
        lines.append(
            row(
                [
                    f"`{stage.number}`",
                    f"`{fmt(stage.tip_diameter_m, 3)} m`",
                    f"`{fmt(stage.hub_diameter_m, 3)} m`",
                    f"`{fmt(stage.blade_height_m, 3)} m`",
                    f"`{fmt(stage.annulus_area_m2, 2)} m2`",
                    f"`{fmt(stage.axial_velocity_m_s, 0)} m/s`",
                    f"`{stage.blade_count}`",
                    f"`{stage.vane_count}`",
                    f"`{fmt(stage.chord_mm, 0)} mm`",
                    f"`{fmt(stage.solidity, 2)}`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Geometry interpretation:",
            "",
            "- The hub line rises to about `1.63 m`, reducing blade height relative to the previous generous annulus.",
            "- Blade height grows from about `0.21 m` to about `0.29 m`, compared with the previous `0.255-0.350 m` placeholder.",
            "- Axial velocity rises into the `66-74 m/s` class, close to the `~70 m/s` target from `TF-CALC-000021`.",
            "- The active stack grows from `2.25 m` to `3.00 m`.",
            "",
            "## Velocity Triangle Check",
            "",
            row([
                "Stage",
                "Mean Speed",
                "Flow Coefficient",
                "Loading",
                "Swirl Change",
                "Turning Proxy",
            ]),
            row(["---:", "---:", "---:", "---:", "---:", "---:"]),
        ]
    )

    for stage in stages:
        lines.append(
            row(
                [
                    f"`{stage.number}`",
                    f"`{fmt(stage.mean_speed_m_s, 0)} m/s`",
                    f"`{fmt(stage.flow_coefficient, 2)}`",
                    f"`{fmt(stage.loading_coefficient, 2)}`",
                    f"`{fmt(stage.swirl_change_m_s, 0)} m/s`",
                    f"`{fmt(stage.turning_proxy_deg, 0)} deg`",
                ]
            )
        )

    avg_phi = sum(stage.flow_coefficient for stage in stages) / STAGE_COUNT
    avg_loading = sum(stage.loading_coefficient for stage in stages) / STAGE_COUNT
    avg_turning = sum(stage.turning_proxy_deg for stage in stages) / STAGE_COUNT

    lines.extend(
        [
            "",
            "Meanline summary:",
            "",
            "```text",
            f"Average flow coefficient: {avg_phi:.2f}",
            f"Average loading coefficient: {avg_loading:.2f}",
            f"Average turning proxy: {avg_turning:.0f} deg",
            "```",
            "",
            "The `12` stage / `0.85x` annulus rerun does not produce final metal angles, but it relaxes the previous high-turning warning enough to justify a turbine map placeholder.",
            "",
            "## Blade And Vane Counts",
            "",
            row(["Stage Group", "Stages", "Rotor Blades Per Row", "Stator Vanes Per Row", "Chord"]),
            row(["---", "---", "---:", "---:", "---:"]),
            row(["Front", "`1-3`", "`92`", "`92`", "`80 mm`"]),
            row(["Front-mid", "`4-6`", "`100`", "`100`", "`85 mm`"]),
            row(["Rear-mid", "`7-9`", "`108`", "`108`", "`90 mm`"]),
            row(["Rear", "`10-12`", "`116`", "`116`", "`95 mm`"]),
            "",
            row(["Quantity", "First-Pass Value"]),
            row(["---", "---:"]),
            row(["Rotor rows", "`12`"]),
            row(["Stator rows", "`12`"]),
            row(["Rotor blades per turbine", f"`{total_blades}`"]),
            row(["Stator vanes per turbine", f"`{total_vanes}`"]),
            row(["Total airfoil elements per turbine placeholder", f"`{total_blades + total_vanes}`"]),
            "",
            "These counts are still pitch and packaging placeholders. They are not selected airfoil counts for manufacturing.",
            "",
            "## Rotor And Casing Envelope Update",
            "",
            row(["Field", "12-Stage Baseline Placeholder"]),
            row(["---", "---:"]),
            row(["Active aerodynamic stack length", f"`{active_stack_m:.2f} m`"]),
            row(["Rotor assembly envelope", "`5.25-6.25 m`"]),
            row(["Turbine casing bore class", "`~2.25 m`"]),
            row(["Turbine casing outer diameter class", "`3.0-3.5 m`"]),
            row(["Turbine casing length class", "`5.75-6.75 m`"]),
            row(["Nominal shaft torque at `330 MWe`", f"`~{nominal_torque_kn_m:.0f} kN-m`"]),
            row(["Effective rotating mass placeholder", f"`{effective_mass_kg:,.0f} kg`"]),
            row(["Effective radius of gyration placeholder", f"`{rg_m:.2f} m`"]),
            row(["Effective inertia placeholder", f"`{inertia:,.0f} kg-m2`"]),
            row(["Stored energy at `3600 RPM`", f"`~{stored_energy_gj:.2f} GJ`"]),
            "",
            "The casing diameter class stays near the previous direct-speed turbine placeholder because maximum tip diameter is unchanged. The casing length and rotor assembly envelope grow with the active stack.",
            "",
            "## Comparison To Previous 9-Stage Placeholder",
            "",
            row(["Metric", "Previous 9-Stage Placeholder", "12-Stage 0.85x Baseline"]),
            row(["---", "---:", "---:"]),
            row(["Stage count", "`9`", "`12`"]),
            row(["Annulus area range", "`1.44-2.03 m2`", f"`{stages[0].annulus_area_m2:.2f}-{stages[-1].annulus_area_m2:.2f} m2`"]),
            row(["Blade height range", "`0.255-0.350 m`", f"`{stages[0].blade_height_m:.3f}-{stages[-1].blade_height_m:.3f} m`"]),
            row(["Active stack length", "`2.25 m`", "`3.00 m`"]),
            row(["Average flow coefficient", "`0.17-0.18`", f"`{avg_phi:.2f}`"]),
            row(["Meanline loading", "`1.6-1.7`", f"`{avg_loading:.2f}`"]),
            row(["Turning proxy", "`~78 deg`", f"`~{avg_turning:.0f} deg`"]),
            row(["Rotor blades per turbine", "`864`", f"`{total_blades}`"]),
            row(["Stator vanes per turbine", "`864`", f"`{total_vanes}`"]),
            "",
            "## Finding",
            "",
            "Use this as the active conceptual turbine geometry baseline for the next turbine map pass:",
            "",
            "```text",
            "Turbine geometry baseline: 12 axial stages, direct 3600 RPM",
            "Annulus: 0.85x previous generous 9-stage annulus",
            f"Tip diameter range: {stages[0].tip_diameter_m:.2f}-{stages[-1].tip_diameter_m:.2f} m",
            f"Hub diameter range: {stages[0].hub_diameter_m:.2f}-{stages[-1].hub_diameter_m:.2f} m",
            f"Blade height range: {stages[0].blade_height_m:.3f}-{stages[-1].blade_height_m:.3f} m",
            f"Annulus area range: {stages[0].annulus_area_m2:.2f}-{stages[-1].annulus_area_m2:.2f} m2",
            f"Average flow coefficient: {avg_phi:.2f}",
            f"Average loading coefficient: {avg_loading:.2f}",
            f"Active aerodynamic stack length: {active_stack_m:.2f} m",
            "```",
            "",
            "This rerun supersedes the `9` stage blade/stator geometry as the active conceptual geometry baseline. The older `9` stage report remains useful as traceable design history and comparison context.",
            "",
            "## Required Follow-On Work",
            "",
            "- Build a turbine map placeholder around this `12` stage baseline.",
            "- Re-run rotor-dynamic placeholders for the longer active stack and updated mass placeholder.",
            "- Re-run casing thermal-growth and tip-clearance stack-up for the tighter annulus.",
            "- Add blade/vane material and cooling boundary assumptions.",
            "- Add blade stress, creep, fatigue, vibration, and overspeed placeholders.",
            "- Do not generate build-ready airfoil surfaces until the turbine map and mechanical checks exist.",
            "",
        ]
    )

    return "\n".join(lines)


def main() -> None:
    output = Path(__file__).with_name("brayton-turbine-12-stage-geometry-baseline.md")
    output.write_text(make_report(), encoding="utf-8")
    print(f"wrote {output}")


if __name__ == "__main__":
    main()
