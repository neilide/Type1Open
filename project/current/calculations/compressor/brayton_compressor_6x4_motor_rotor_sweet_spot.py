"""Generate 6x4 compressor motor/rotor sweet-spot sizing study.

This deterministic first-pass study reopens the 6 installed / 4 running
compressor architecture while keeping the conventional axial rotor-stator
model. It compares compressor aero, motor, rotor, and magnetic-bearing burden
in one table. It is not a compressor design solver, vendor motor selection,
rotor-dynamic model, AMB controller design, pressure-boundary calculation, or
build-ready CAD basis.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Basis:
    serial: str = "TF-CALC-000031"
    total_installed_trains: int = 6
    running_trains: int = 4
    standby_trains: int = 2
    total_mass_flow_kg_s: float = 550.0
    inlet_pressure_pa: float = 3.75e6
    outlet_pressure_pa: float = 7.50e6
    inlet_temperature_k: float = 325.0
    outlet_temperature_k: float = 446.0
    helium_r_j_kg_k: float = 2077.0
    gamma: float = 1.66
    cp_j_kg_k: float = 5193.0
    pressure_ratio: float = 2.0
    total_compressor_power_mw: float = 346.8
    motor_efficiency: float = 0.98
    power_factor: float = 0.95
    titanium_density_kg_m3: float = 4430.0
    titanium_shear_modulus_pa: float = 44.0e9
    overspeed_factor: float = 1.10
    first_critical_margin: float = 1.30

    @property
    def mass_flow_per_train_kg_s(self) -> float:
        return self.total_mass_flow_kg_s / self.running_trains

    @property
    def power_per_train_mw(self) -> float:
        return self.total_compressor_power_mw / self.running_trains

    @property
    def inlet_density_kg_m3(self) -> float:
        return self.inlet_pressure_pa / (self.helium_r_j_kg_k * self.inlet_temperature_k)

    @property
    def inlet_volumetric_flow_m3_s(self) -> float:
        return self.mass_flow_per_train_kg_s / self.inlet_density_kg_m3

    @property
    def specific_work_j_kg(self) -> float:
        return self.cp_j_kg_k * (self.outlet_temperature_k - self.inlet_temperature_k)

    @property
    def inlet_speed_of_sound_m_s(self) -> float:
        return math.sqrt(self.gamma * self.helium_r_j_kg_k * self.inlet_temperature_k)


@dataclass(frozen=True)
class SweepPoint:
    rpm: float
    tip_diameter_m: float
    hub_to_tip: float
    target_stage_loading: float


@dataclass(frozen=True)
class CandidateResult:
    label: str
    point: SweepPoint
    stage_count: int
    hub_diameter_m: float
    annulus_area_m2: float
    axial_velocity_m_s: float
    tip_speed_m_s: float
    flow_coefficient: float
    stage_work_kj_kg: float
    stage_loading: float
    stage_pressure_ratio: float
    motor_frequency_hz: float
    motor_mva: float
    current_72_kA: float
    current_138_kA: float
    torque_kn_m: float
    motor_loss_mw: float
    active_length_m: float
    rotor_assembly_length_m: float
    casing_length_m: float
    casing_od_m: float
    torque_path_diameter_m: float
    rotor_mass_kg: float
    radius_gyration_m: float
    inertia_kg_m2: float
    stored_energy_mj: float
    overspeed_energy_mj: float
    tip_stress_indicator_mpa: float
    torsional_shear_mpa: float
    torsional_twist_deg: float
    bearing_span_m: float
    first_critical_target_rpm: float
    equivalent_support_stiffness_gn_m: float
    motor_pain: int
    aero_pain: int
    rotor_pain: int
    amb_pain: int
    packaging_pain: int
    total_pain: int
    notes: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def fmt(value: float, digits: int = 2) -> str:
    return f"{value:.{digits}f}"


def clamp_pain(value: int) -> int:
    return max(1, min(5, value))


def pain_from_thresholds(value: float, thresholds: list[float]) -> int:
    for index, threshold in enumerate(thresholds, start=1):
        if value <= threshold:
            return index
    return len(thresholds) + 1


def annulus_area(tip_diameter_m: float, hub_to_tip: float) -> float:
    hub_diameter_m = tip_diameter_m * hub_to_tip
    return math.pi / 4.0 * (tip_diameter_m**2 - hub_diameter_m**2)


def torque_kn_m(power_mw: float, rpm: float) -> float:
    omega = 2.0 * math.pi * rpm / 60.0
    return power_mw * 1.0e6 / omega / 1.0e3


def current_ka(power_mw: float, voltage_kv: float, basis: Basis) -> float:
    return (
        power_mw
        * 1.0e6
        / (math.sqrt(3.0) * voltage_kv * 1.0e3 * basis.power_factor * basis.motor_efficiency)
        / 1.0e3
    )


def public_motor_fit_pain(rpm: float, power_mw: float) -> int:
    if rpm <= 6500.0 and power_mw <= 100.0:
        return 1
    if rpm <= 7200.0 and power_mw <= 100.0:
        return 2
    if rpm <= 8000.0 and power_mw <= 90.0:
        return 3
    if rpm <= 9000.0 and power_mw <= 90.0:
        return 4
    return 5


def score_aero(
    flow_coefficient: float,
    axial_velocity_m_s: float,
    stage_loading: float,
    stage_count: int,
    stage_pressure_ratio: float,
) -> int:
    phi_pain = 1 if 0.20 <= flow_coefficient <= 0.35 else 2 if 0.15 <= flow_coefficient <= 0.45 else 4
    axial_pain = 1 if 80.0 <= axial_velocity_m_s <= 130.0 else 2 if 60.0 <= axial_velocity_m_s <= 160.0 else 4
    loading_pain = 1 if 0.35 <= stage_loading <= 0.48 else 2 if 0.28 <= stage_loading <= 0.55 else 4
    stage_pain = 1 if 12 <= stage_count <= 22 else 2 if 10 <= stage_count <= 28 else 4
    pr_pain = 1 if stage_pressure_ratio <= 1.055 else 2 if stage_pressure_ratio <= 1.075 else 4
    return clamp_pain(math.ceil((phi_pain + axial_pain + loading_pain + stage_pain + pr_pain) / 5.0))


def score_rotor(
    tip_stress_indicator_mpa: float,
    torque_kn_m_value: float,
    stored_energy_mj: float,
    torsional_twist_deg: float,
) -> int:
    stress_pain = pain_from_thresholds(tip_stress_indicator_mpa, [650.0, 800.0, 950.0, 1150.0])
    torque_pain = pain_from_thresholds(torque_kn_m_value, [85.0, 110.0, 135.0, 165.0])
    energy_pain = pain_from_thresholds(stored_energy_mj, [180.0, 240.0, 320.0, 430.0])
    twist_pain = pain_from_thresholds(torsional_twist_deg, [0.7, 1.1, 1.6, 2.2])
    return clamp_pain(round((stress_pain + torque_pain + energy_pain + twist_pain) / 4.0))


def score_amb(
    rotor_mass_kg: float,
    bearing_span_m: float,
    stored_energy_mj: float,
    support_stiffness_gn_m: float,
) -> int:
    mass_pain = pain_from_thresholds(rotor_mass_kg, [7000.0, 10000.0, 14000.0, 18000.0])
    span_pain = pain_from_thresholds(bearing_span_m, [2.0, 2.8, 3.6, 4.5])
    energy_pain = pain_from_thresholds(stored_energy_mj, [180.0, 240.0, 320.0, 430.0])
    stiffness_pain = pain_from_thresholds(support_stiffness_gn_m, [8.0, 12.0, 18.0, 28.0])
    return clamp_pain(round((mass_pain + span_pain + energy_pain + stiffness_pain) / 4.0))


def score_packaging(casing_od_m: float, casing_length_m: float, hub_to_tip: float) -> int:
    od_pain = pain_from_thresholds(casing_od_m, [1.15, 1.30, 1.45, 1.65])
    length_pain = pain_from_thresholds(casing_length_m, [2.8, 3.6, 4.5, 5.6])
    hub_pain = 1 if 0.72 <= hub_to_tip <= 0.82 else 2 if 0.65 <= hub_to_tip <= 0.86 else 4
    return clamp_pain(round((od_pain + length_pain + hub_pain) / 3.0))


def result_for(point: SweepPoint, basis: Basis, label: str = "") -> CandidateResult:
    area = annulus_area(point.tip_diameter_m, point.hub_to_tip)
    hub_diameter = point.tip_diameter_m * point.hub_to_tip
    axial_velocity = basis.inlet_volumetric_flow_m3_s / area
    tip_speed = math.pi * point.tip_diameter_m * point.rpm / 60.0
    stage_count = math.ceil(basis.specific_work_j_kg / (point.target_stage_loading * tip_speed**2))
    stage_count = max(1, stage_count)
    stage_work = basis.specific_work_j_kg / stage_count
    stage_loading = stage_work / tip_speed**2
    flow_coefficient = axial_velocity / tip_speed
    stage_pr = basis.pressure_ratio ** (1.0 / stage_count)
    frequency = point.rpm / 60.0
    motor_mva = basis.power_per_train_mw / (basis.power_factor * basis.motor_efficiency)
    torque = torque_kn_m(basis.power_per_train_mw, point.rpm)
    motor_loss = basis.power_per_train_mw * (1.0 / basis.motor_efficiency - 1.0)

    # Preserve the established 110 mm/stage first-pass axial pitch convention.
    active_length = stage_count * 0.110
    rotor_assembly_length = active_length + 0.65 + min(0.50, 0.015 * stage_count)
    casing_length = active_length + 1.00 + 0.035 * stage_count
    casing_od = point.tip_diameter_m + 0.30 + 0.05 * max(0.0, point.tip_diameter_m - 0.90)

    torque_path_diameter = max(0.22, min(0.32, 0.22 + 0.18 * (point.tip_diameter_m - 0.70)))
    radius_gyration = 0.24 * (point.tip_diameter_m / 0.70) ** 0.85
    rotor_mass = 5000.0 * (point.tip_diameter_m / 0.70) ** 1.70 * (rotor_assembly_length / 1.80) ** 0.75
    inertia = rotor_mass * radius_gyration**2
    omega = 2.0 * math.pi * point.rpm / 60.0
    stored_energy = 0.5 * inertia * omega**2 / 1.0e6
    overspeed_energy = stored_energy * basis.overspeed_factor**2
    tip_stress_indicator = basis.titanium_density_kg_m3 * tip_speed**2 / 1.0e6

    torque_nm = torque * 1.0e3
    polar_m4 = math.pi * torque_path_diameter**4 / 32.0
    torsional_shear = 16.0 * torque_nm / (math.pi * torque_path_diameter**3) / 1.0e6
    torsional_twist = (
        torque_nm
        * rotor_assembly_length
        / (polar_m4 * basis.titanium_shear_modulus_pa)
        * 180.0
        / math.pi
    )

    bearing_span = active_length + 0.50
    critical_target = point.rpm * basis.first_critical_margin
    critical_omega = 2.0 * math.pi * critical_target / 60.0
    support_stiffness = rotor_mass * critical_omega**2 / 1.0e9

    motor_pain = public_motor_fit_pain(point.rpm, basis.power_per_train_mw)
    aero_pain = score_aero(flow_coefficient, axial_velocity, stage_loading, stage_count, stage_pr)
    rotor_pain = score_rotor(tip_stress_indicator, torque, stored_energy, torsional_twist)
    amb_pain = score_amb(rotor_mass, bearing_span, stored_energy, support_stiffness)
    packaging_pain = score_packaging(casing_od, casing_length, point.hub_to_tip)
    total_pain = (
        2 * motor_pain
        + 2 * aero_pain
        + 2 * amb_pain
        + rotor_pain
        + packaging_pain
    )

    notes = []
    if stage_pr <= 1.055:
        notes.append("gentle stage PR")
    elif stage_pr <= 1.075:
        notes.append("high but compact stage PR")
    else:
        notes.append("aggressive stage PR")
    if point.hub_to_tip >= 0.75:
        notes.append("fat hub room")
    if motor_pain <= 2:
        notes.append("public-motor-speed corridor")
    elif motor_pain >= 5:
        notes.append("severe high-speed motor overlap")

    return CandidateResult(
        label=label
        or (
            f"{point.rpm:.0f} RPM / {point.tip_diameter_m:.2f} m / "
            f"H-T {point.hub_to_tip:.2f} / psi {point.target_stage_loading:.2f}"
        ),
        point=point,
        stage_count=stage_count,
        hub_diameter_m=hub_diameter,
        annulus_area_m2=area,
        axial_velocity_m_s=axial_velocity,
        tip_speed_m_s=tip_speed,
        flow_coefficient=flow_coefficient,
        stage_work_kj_kg=stage_work / 1000.0,
        stage_loading=stage_loading,
        stage_pressure_ratio=stage_pr,
        motor_frequency_hz=frequency,
        motor_mva=motor_mva,
        current_72_kA=current_ka(basis.power_per_train_mw, 7.2, basis),
        current_138_kA=current_ka(basis.power_per_train_mw, 13.8, basis),
        torque_kn_m=torque,
        motor_loss_mw=motor_loss,
        active_length_m=active_length,
        rotor_assembly_length_m=rotor_assembly_length,
        casing_length_m=casing_length,
        casing_od_m=casing_od,
        torque_path_diameter_m=torque_path_diameter,
        rotor_mass_kg=rotor_mass,
        radius_gyration_m=radius_gyration,
        inertia_kg_m2=inertia,
        stored_energy_mj=stored_energy,
        overspeed_energy_mj=overspeed_energy,
        tip_stress_indicator_mpa=tip_stress_indicator,
        torsional_shear_mpa=torsional_shear,
        torsional_twist_deg=torsional_twist,
        bearing_span_m=bearing_span,
        first_critical_target_rpm=critical_target,
        equivalent_support_stiffness_gn_m=support_stiffness,
        motor_pain=motor_pain,
        aero_pain=aero_pain,
        rotor_pain=rotor_pain,
        amb_pain=amb_pain,
        packaging_pain=packaging_pain,
        total_pain=total_pain,
        notes=", ".join(notes),
    )


def sweep_results(basis: Basis) -> list[CandidateResult]:
    rpms = [6500.0, 7200.0, 8000.0, 9000.0, 10000.0, 10900.0]
    tip_diameters = [0.70, 0.80, 0.90, 1.00, 1.10, 1.20]
    hub_ratios = [0.65, 0.70, 0.75, 0.80, 0.85, 0.90]
    loadings = [0.35, 0.40, 0.45, 0.50]
    results: list[CandidateResult] = []
    for rpm in rpms:
        for tip_diameter in tip_diameters:
            for hub_ratio in hub_ratios:
                for loading in loadings:
                    point = SweepPoint(rpm, tip_diameter, hub_ratio, loading)
                    result = result_for(point, basis)
                    if not 10 <= result.stage_count <= 35:
                        continue
                    if not 240.0 <= result.tip_speed_m_s <= 460.0:
                        continue
                    if not 55.0 <= result.axial_velocity_m_s <= 175.0:
                        continue
                    if not 0.12 <= result.flow_coefficient <= 0.55:
                        continue
                    results.append(result)
    return sorted(
        results,
        key=lambda item: (
            item.total_pain,
            item.motor_pain,
            item.amb_pain,
            abs(item.stage_count - 16),
            item.casing_length_m,
        ),
    )


def named_candidates(basis: Basis) -> list[CandidateResult]:
    candidates = [
        (
            "Compact high-speed reference",
            SweepPoint(10900.0, 0.70, 0.65, 0.40),
        ),
        (
            "Fat-hub compact high-speed",
            SweepPoint(10000.0, 0.80, 0.75, 0.35),
        ),
        (
            "Mid-speed 120 Hz candidate",
            SweepPoint(7200.0, 0.90, 0.75, 0.40),
        ),
        (
            "Public-motor compact sweet spot",
            SweepPoint(6500.0, 0.90, 0.75, 0.40),
        ),
        (
            "Large low-speed low-stage candidate",
            SweepPoint(6500.0, 1.10, 0.85, 0.40),
        ),
        (
            "Current Option B speed reference",
            SweepPoint(6500.0, 0.825, 0.848, 0.40),
        ),
    ]
    return [result_for(point, basis, label) for label, point in candidates]


def result_row(result: CandidateResult) -> list[str]:
    return [
        result.label,
        f"`{result.point.rpm:.0f}`",
        f"`{result.point.tip_diameter_m:.3f} m`",
        f"`{result.point.hub_to_tip:.3f}`",
        f"`{result.hub_diameter_m:.3f} m`",
        f"`{result.stage_count}`",
        f"`{result.stage_pressure_ratio:.4f}`",
        f"`{result.tip_speed_m_s:.0f} m/s`",
        f"`{result.axial_velocity_m_s:.0f} m/s`",
        f"`{result.flow_coefficient:.2f}`",
        f"`{result.stage_loading:.2f}`",
        f"`{result.torque_kn_m:.1f} kN-m`",
        f"`{result.total_pain}`",
    ]


def motor_row(result: CandidateResult) -> list[str]:
    return [
        result.label,
        f"`{basis_power_mw():.1f} MW`",
        f"`{result.motor_mva:.1f} MVA`",
        f"`{result.motor_frequency_hz:.1f} Hz`",
        f"`{result.current_72_kA:.2f} kA`",
        f"`{result.current_138_kA:.2f} kA`",
        f"`{result.torque_kn_m:.1f} kN-m`",
        f"`{result.motor_loss_mw:.2f} MWth`",
        f"`{result.motor_pain}`",
    ]


def basis_power_mw() -> float:
    return Basis().power_per_train_mw


def rotor_row(result: CandidateResult) -> list[str]:
    return [
        result.label,
        f"`{result.active_length_m:.2f} m`",
        f"`{result.rotor_assembly_length_m:.2f} m`",
        f"`{result.casing_length_m:.2f} m`",
        f"`{result.casing_od_m:.2f} m`",
        f"`{result.rotor_mass_kg / 1000.0:.1f} t`",
        f"`{result.radius_gyration_m:.3f} m`",
        f"`{result.stored_energy_mj:.0f} MJ`",
        f"`{result.overspeed_energy_mj:.0f} MJ`",
        f"`{result.tip_stress_indicator_mpa:.0f} MPa`",
        f"`{result.torsional_shear_mpa:.0f} MPa`",
        f"`{result.torsional_twist_deg:.2f} deg`",
    ]


def amb_row(result: CandidateResult) -> list[str]:
    return [
        result.label,
        f"`{result.bearing_span_m:.2f} m`",
        f"`{result.first_critical_target_rpm:.0f} RPM`",
        f"`{result.equivalent_support_stiffness_gn_m:.1f} GN/m`",
        f"`{result.stored_energy_mj:.0f} MJ`",
        f"`{result.overspeed_energy_mj:.0f} MJ`",
        f"`{result.amb_pain}`",
    ]


def score_row(result: CandidateResult) -> list[str]:
    return [
        result.label,
        f"`{result.total_pain}`",
        f"`{result.motor_pain}`",
        f"`{result.aero_pain}`",
        f"`{result.rotor_pain}`",
        f"`{result.amb_pain}`",
        f"`{result.packaging_pain}`",
        result.notes,
    ]


def render_markdown() -> str:
    basis = Basis()
    named = named_candidates(basis)
    sweep = sweep_results(basis)
    top = sweep[:12]
    selected = next(item for item in named if item.label == "Public-motor compact sweet spot")

    basis_rows = [
        ["Installed compressor trains", f"`{basis.total_installed_trains}`"],
        ["Running compressor trains", f"`{basis.running_trains}`"],
        ["Standby compressor trains", f"`{basis.standby_trains}`"],
        ["Total helium mass flow", f"`{basis.total_mass_flow_kg_s:.0f} kg/s`"],
        ["Mass flow per running train", f"`{basis.mass_flow_per_train_kg_s:.1f} kg/s`"],
        ["Inlet pressure", f"`{basis.inlet_pressure_pa / 1.0e6:.2f} MPa`"],
        ["Outlet pressure", f"`{basis.outlet_pressure_pa / 1.0e6:.2f} MPa`"],
        ["Pressure ratio", f"`{basis.pressure_ratio:.1f}`"],
        ["Inlet temperature", f"`{basis.inlet_temperature_k:.0f} K`"],
        ["Outlet temperature estimate", f"`{basis.outlet_temperature_k:.0f} K`"],
        ["Specific compressor work", f"`{basis.specific_work_j_kg / 1.0e6:.3f} MJ/kg`"],
        ["Per-running-train power", f"`{basis.power_per_train_mw:.1f} MWe`"],
        ["Inlet volumetric flow per running train", f"`{basis.inlet_volumetric_flow_m3_s:.1f} m3/s`"],
    ]

    selected_rows = [
        ["Architecture", "`6 installed / 4 running / 2 standby`"],
        ["Compressor model", "`standard axial rotor + stator`"],
        ["Selected candidate", f"`{selected.label}`"],
        ["Speed", f"`{selected.point.rpm:.0f} RPM`"],
        ["Tip diameter", f"`{selected.point.tip_diameter_m:.2f} m`"],
        ["Hub-to-tip ratio", f"`{selected.point.hub_to_tip:.2f}`"],
        ["Hub diameter", f"`{selected.hub_diameter_m:.3f} m`"],
        ["Stage count", f"`{selected.stage_count}`"],
        ["Stage pressure ratio", f"`{selected.stage_pressure_ratio:.4f}`"],
        ["Tip speed", f"`{selected.tip_speed_m_s:.0f} m/s`"],
        ["Axial velocity", f"`{selected.axial_velocity_m_s:.0f} m/s`"],
        ["Flow coefficient", f"`{selected.flow_coefficient:.2f}`"],
        ["Nominal motor power", f"`{basis.power_per_train_mw:.1f} MWe`"],
        ["Nominal motor torque", f"`{selected.torque_kn_m:.1f} kN-m`"],
        ["2-pole electrical frequency", f"`{selected.motor_frequency_hz:.1f} Hz`"],
        ["Rotor assembly length", f"`{selected.rotor_assembly_length_m:.2f} m`"],
        ["Casing length", f"`{selected.casing_length_m:.2f} m`"],
        ["Casing OD placeholder", f"`{selected.casing_od_m:.2f} m`"],
        ["Effective rotor mass placeholder", f"`{selected.rotor_mass_kg / 1000.0:.1f} t`"],
        ["Stored energy", f"`{selected.stored_energy_mj:.0f} MJ`"],
        ["First critical target", f"`{selected.first_critical_target_rpm:.0f} RPM`"],
        ["Equivalent support stiffness scale", f"`{selected.equivalent_support_stiffness_gn_m:.1f} GN/m`"],
    ]

    return f"""# Brayton Compressor 6x4 Motor-Rotor Sweet Spot

Serial: `{basis.serial}`
Status: `draft`
Source artifacts: `TF-SPEC-000007`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000003`, `TF-CALC-000004`, `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000013`, `TF-CALC-000025`

## Purpose

This artifact reopens the `6` installed / `4` running helium compressor architecture and sizes the conventional axial `rotor + stator` compressor against motor, rotor, active magnetic bearing, and per-stage compression burden.

The goal is to identify a physical sweet spot between:

- electrical motor speed, power, current, and public availability;
- rotor speed, tip diameter, stored energy, and torsional burden;
- active magnetic bearing span, stiffness scale, and touchdown severity;
- stage count, stage pressure ratio, flow coefficient, and packaging length.

## Boundary

This is a public-safe conceptual sizing study. It is not a compressor map, CFD result, FEA result, motor design, active magnetic bearing design, pressure-vessel design, procurement specification, safety-class design, or build-ready CAD basis.

All motor, rotor, bearing, and casing values are first-pass placeholders. They are useful for ranking concepts and selecting the next calculation target only.

## Fixed 6x4 Basis

{md_table(["Quantity", "Value"], basis_rows)}

The thermodynamic basis is intentionally held fixed so the study isolates physical compressor and drive architecture effects.

## Candidate Sweep

The sweep evaluates combinations of:

- rotor speeds: `6,500`, `7,200`, `8,000`, `9,000`, `10,000`, and `10,900 RPM`;
- tip diameters: `0.70-1.20 m`;
- hub-to-tip ratios: `0.65-0.90`;
- target stage loading coefficients: `0.35-0.50`.

Candidates are retained when they remain in the conceptual axial-compressor envelope:

```text
10 <= stage_count <= 35
240 m/s <= tip_speed <= 460 m/s
55 m/s <= axial_velocity <= 175 m/s
0.12 <= flow_coefficient <= 0.55
```

Stage count is derived from:

```text
stage_work = specific_work / stage_count
stage_loading = stage_work / U_tip^2
stage_pressure_ratio = total_pressure_ratio^(1 / stage_count)
```

## Representative Candidates

{md_table(["Candidate", "RPM", "Tip Diameter", "H/T", "Hub Diameter", "Stages", "Stage PR", "Tip Speed", "Axial Velocity", "Phi", "Psi", "Torque", "Pain"], [result_row(item) for item in named])}

## Top Sweep Results

{md_table(["Candidate", "RPM", "Tip Diameter", "H/T", "Hub Diameter", "Stages", "Stage PR", "Tip Speed", "Axial Velocity", "Phi", "Psi", "Torque", "Pain"], [result_row(item) for item in top])}

The lowest numerical score is not a final optimizer result. It is a screening guide that helps identify where the physical trade stops being dominated by one subsystem.

## Motor Screen

{md_table(["Candidate", "Power", "MVA", "2-Pole Frequency", "Current At 7.2 kV", "Current At 13.8 kV", "Torque", "Motor Loss", "Motor Pain"], [motor_row(item) for item in named])}

Motor pain is scored from public motor-envelope fit:

- `1`: `86.7 MW` class at or below about `6,500 RPM`.
- `2`: near `120 Hz` 2-pole region, still a custom package.
- `3-4`: high-speed/high-power overlap needing a narrow custom lane.
- `5`: severe public high-speed/high-power overlap near the old compact reference.

## Rotor Screen

{md_table(["Candidate", "Active Length", "Rotor Assembly", "Casing Length", "Casing OD", "Rotor Mass", "r_g", "Stored Energy", "110% Energy", "Tip Stress Indicator", "Torque-Path Shear", "Twist"], [rotor_row(item) for item in named])}

Rotor mass is a scaling placeholder anchored to the existing `0.70 m`, `10` stage, `10,900 RPM`, `5,000 kg` compact-reference rotor and moderated toward the longer Option B mass range. It is not a structural mass model.

## Active Magnetic Bearing Screen

{md_table(["Candidate", "Bearing Span", "First Critical Target", "Support Stiffness Scale", "Touchdown Energy", "110% Energy", "AMB Pain"], [amb_row(item) for item in named])}

The support stiffness scale uses the same placeholder relation as the earlier rotor-dynamic artifact:

```text
first_critical_target = 1.30 * operating_rpm
K_equiv = m_rotor * omega_critical^2
```

These values are not AMB selections. They are scale checks for rotor-dynamic difficulty.

## Pain Score Summary

{md_table(["Candidate", "Total Pain", "Motor", "Aero", "Rotor", "AMB", "Packaging", "Notes"], [score_row(item) for item in named])}

Scoring weights motor, aero, and magnetic-bearing behavior more heavily than packaging because those are the present architecture blockers:

```text
total = 2*motor + 2*aero + 2*AMB + rotor + packaging
```

## Recommended Sweet Spot

Carry this candidate forward as the first `6x4` physical sizing target:

{md_table(["Field", "Selected Value"], selected_rows)}

This candidate is attractive because it moves the original compact compressor out of the severe `10,900 RPM` motor overlap while avoiding the very long `32` stage Option B compressor. It also keeps stage pressure ratio lower than the old 10-stage compact reference and keeps the active magnetic bearing stiffness scale below the original high-speed compact case.

The result is not saying `6,500 RPM / 0.90 m / 17 stages` is final. It says this is the first place in the `6x4` conventional rotor-stator sweep where electrical motor feasibility, rotor stored energy, AMB stiffness scale, compressor stage loading, and casing length all look simultaneously tolerable.

## Interpretation

The old compact reference remains mechanically compact, but it is dominated by the motor problem: about `86.7 MW` at `10,900 RPM` and `181.7 Hz`.

The large low-speed candidate is motor-friendly, but it spends too much diameter, hub ratio, and rotor mass to reduce stage count. It is useful as a lower-speed boundary, not the first sweet spot.

The mid-speed `7,200 RPM` candidate is a credible alternate if the project wants to target a broader `120 Hz` drive conversation, but it still sits above the cleanest public high-power motor speed corridor.

The selected `6,500 RPM`, `0.90 m`, `17` stage candidate is the best first compromise in this screen.

## Required Follow-On Artifacts

- Replace the simple stage-loading screen with a row-by-row mean-line model for the selected `6x4` candidate.
- Build a rotor mass and inertia model from explicit rotor, drum, seal, balance, and coupling geometry.
- Run a real rotor-dynamic model with bearing station placement, controller stiffness/damping, mode shapes, and coastdown behavior.
- Screen motor package feasibility with vendor-style voltage, winding, cooling, and drive topology assumptions.
- Rework casing, stator support, seal, and clearance architecture for the selected diameter and stage count.
- Generate CAD only after the row-by-row mean-line and physical assembly assumptions are updated.

## Finding

For the `6` installed / `4` running conventional rotor-stator compressor architecture, the first-pass sweet spot is not the original `0.70 m`, `10` stage, `10,900 RPM` compact machine and not the current long `32` stage lower-flow Option B package.

The recommended next study point is:

```text
6 installed / 4 running / 2 standby
standard axial rotor + stator compressor
86.7 MWe per running train
6,500 RPM
0.90 m tip diameter
0.75 hub-to-tip ratio
0.675 m hub diameter
17 axial stages
stage pressure ratio about 1.0416
```

This point is motor-friendlier, AMB-friendlier, and stage-loading-friendlier than the compact reference while staying much shorter than the 32-stage Option B package.
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-6x4-motor-rotor-sweet-spot.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
