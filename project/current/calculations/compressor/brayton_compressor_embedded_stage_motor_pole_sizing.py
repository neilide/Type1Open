"""Generate embedded stage motor pole packaging study.

This deterministic first-pass calculator screens radial-flux annular and
axial-flux disk motor layouts for the 17-stage embedded motor compressor
concept. It uses simple public-safe electrical and geometric proxies to find
compact, manageable configurations. It is not an electromagnetic design,
insulation-system approval, thermal design, vendor selection, safety-class
electrical design, or CAD release.
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class StageMotorBasis:
    serial: str = "TF-CALC-000032"
    source_train_power_mw: float = 86.7
    stage_count: int = 17
    rpm: float = 6500.0
    power_factor: float = 0.95
    motor_efficiency: float = 0.98
    hub_outer_diameter_m: float = 0.675
    motor_outer_clearance_m: float = 0.035
    minimum_inner_service_bore_m: float = 0.220
    stage_pitch_m: float = 0.110
    radial_flux_axial_limit_m: float = 0.095
    axial_flux_axial_limit_m: float = 0.105
    target_current_density_a_mm2: float = 6.0
    max_current_density_a_mm2: float = 8.0
    copper_density_kg_m3: float = 8960.0

    @property
    def power_per_stage_mw(self) -> float:
        return self.source_train_power_mw / self.stage_count

    @property
    def omega_rad_s(self) -> float:
        return 2.0 * math.pi * self.rpm / 60.0

    @property
    def torque_per_stage_kn_m(self) -> float:
        return self.power_per_stage_mw * 1.0e6 / self.omega_rad_s / 1.0e3

    @property
    def motor_outer_diameter_limit_m(self) -> float:
        return self.hub_outer_diameter_m - 2.0 * self.motor_outer_clearance_m

    @property
    def heat_rejection_kw(self) -> float:
        return self.power_per_stage_mw * 1000.0 * (1.0 / self.motor_efficiency - 1.0)


@dataclass(frozen=True)
class SweepConfig:
    topology: str
    pole_count: int
    voltage_kv: float
    turns_per_phase: int
    parallel_paths: int
    insulation_build_mm: float
    fill_factor: float
    cooling_allowance_mm: float


@dataclass(frozen=True)
class MotorResult:
    config: SweepConfig
    electrical_frequency_hz: float
    line_current_a: float
    phase_current_a: float
    path_current_a: float
    phase_voltage_v: float
    volts_per_turn: float
    bare_conductor_area_mm2: float
    bare_conductor_diameter_mm: float
    insulated_conductor_diameter_mm: float
    total_insulated_copper_area_mm2: float
    slot_window_area_mm2: float
    cooling_area_mm2: float
    required_radial_build_mm: float
    required_axial_build_mm: float
    outer_diameter_m: float
    radial_margin_mm: float
    axial_margin_mm: float
    pole_pitch_mm: float
    current_density_a_mm2: float
    cooling_heat_flux_kw_m2: float
    copper_mass_kg: float
    copper_loss_kw_proxy: float
    electrical_pain: int
    insulation_pain: int
    cooling_pain: int
    packaging_pain: int
    mechanical_pain: int
    total_pain: int
    fit_status: str
    notes: str


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def fmt_voltage(voltage_kv: float) -> str:
    return f"{voltage_kv:.2f}".rstrip("0").rstrip(".")


def clamp_pain(value: int) -> int:
    return max(1, min(5, value))


def pain_from_thresholds(value: float, thresholds: list[float]) -> int:
    for index, threshold in enumerate(thresholds, start=1):
        if value <= threshold:
            return index
    return len(thresholds) + 1


def line_current_a(power_mw: float, voltage_kv: float, basis: StageMotorBasis) -> float:
    return (
        power_mw
        * 1.0e6
        / (math.sqrt(3.0) * voltage_kv * 1.0e3 * basis.power_factor * basis.motor_efficiency)
    )


def electrical_frequency_hz(rpm: float, pole_count: int) -> float:
    return rpm * pole_count / 120.0


def conductor_dimensions(
    path_current_a: float,
    basis: StageMotorBasis,
    insulation_build_mm: float,
) -> tuple[float, float, float, float]:
    bare_area = path_current_a / basis.target_current_density_a_mm2
    bare_diameter = math.sqrt(4.0 * bare_area / math.pi)
    insulated_diameter = bare_diameter + 2.0 * insulation_build_mm
    insulated_area = math.pi * (insulated_diameter / 2.0) ** 2
    current_density = path_current_a / bare_area
    return bare_area, bare_diameter, insulated_diameter, insulated_area, current_density


def electrical_pain(config: SweepConfig, result_frequency_hz: float, line_current_value_a: float, path_current_a: float) -> int:
    voltage_pain = 1 if 3.0 <= config.voltage_kv <= 6.6 else 2 if config.voltage_kv <= 7.2 else 4
    if config.voltage_kv <= 1.0:
        voltage_pain = 5
    frequency_pain = pain_from_thresholds(result_frequency_hz, [130.0, 260.0, 450.0, 700.0])
    line_current_pain = pain_from_thresholds(line_current_value_a, [500.0, 900.0, 1400.0, 2200.0])
    path_current_pain = pain_from_thresholds(path_current_a, [120.0, 220.0, 350.0, 550.0])
    return clamp_pain(round((voltage_pain + frequency_pain + line_current_pain + path_current_pain) / 4.0))


def insulation_pain(config: SweepConfig, volts_per_turn: float, insulated_diameter_mm: float) -> int:
    voltage_pain = 1 if config.voltage_kv <= 4.16 else 2 if config.voltage_kv <= 6.6 else 3 if config.voltage_kv <= 7.2 else 5
    vpt_pain = pain_from_thresholds(volts_per_turn, [350.0, 600.0, 900.0, 1300.0])
    diameter_pain = pain_from_thresholds(insulated_diameter_mm, [8.0, 11.0, 15.0, 20.0])
    build_pain = pain_from_thresholds(config.insulation_build_mm, [0.4, 0.8, 1.2, 1.8])
    return clamp_pain(round((voltage_pain + vpt_pain + diameter_pain + build_pain) / 4.0))


def cooling_pain(heat_flux_kw_m2: float, cooling_area_mm2: float, current_density_a_mm2: float) -> int:
    heat_flux_pain = pain_from_thresholds(heat_flux_kw_m2, [400.0, 800.0, 1300.0, 2000.0])
    area_pain = 1 if cooling_area_mm2 >= 3000.0 else 2 if cooling_area_mm2 >= 1800.0 else 4
    current_density_pain = pain_from_thresholds(current_density_a_mm2, [4.0, 6.0, 8.0, 10.0])
    return clamp_pain(round((heat_flux_pain + area_pain + current_density_pain) / 3.0))


def radial_flux_result(config: SweepConfig, basis: StageMotorBasis) -> MotorResult:
    line_current = line_current_a(basis.power_per_stage_mw, config.voltage_kv, basis)
    phase_current = line_current
    path_current = phase_current / config.parallel_paths
    phase_voltage = config.voltage_kv * 1000.0 / math.sqrt(3.0)
    volts_per_turn = phase_voltage / config.turns_per_phase
    frequency = electrical_frequency_hz(basis.rpm, config.pole_count)
    bare_area, bare_diameter, insulated_diameter, insulated_area, current_density = conductor_dimensions(
        path_current, basis, config.insulation_build_mm
    )
    total_insulated_area = 3.0 * config.turns_per_phase * config.parallel_paths * insulated_area
    slot_window_area = total_insulated_area / config.fill_factor
    cooling_area = config.cooling_allowance_mm * basis.radial_flux_axial_limit_m * 1000.0

    mean_diameter = 0.5 * (basis.minimum_inner_service_bore_m + basis.motor_outer_diameter_limit_m)
    mean_circumference_mm = math.pi * mean_diameter * 1000.0
    slot_open_fraction = 0.42
    winding_radial_height = slot_window_area / (slot_open_fraction * mean_circumference_mm * basis.radial_flux_axial_limit_m * 1000.0)
    pole_pitch = math.pi * mean_diameter * 1000.0 / config.pole_count
    yoke_radial = max(12.0, 0.055 * pole_pitch)
    tooth_and_liner = 16.0
    can_gap_rotor_sleeve = 12.0
    radial_build = (
        yoke_radial
        + tooth_and_liner
        + winding_radial_height
        + config.cooling_allowance_mm
        + 2.0 * config.insulation_build_mm
        + can_gap_rotor_sleeve
    )
    outer_diameter = basis.minimum_inner_service_bore_m + 2.0 * radial_build / 1000.0
    radial_margin = (basis.motor_outer_diameter_limit_m - outer_diameter) * 500.0
    axial_build = basis.radial_flux_axial_limit_m * 1000.0
    axial_margin = basis.stage_pitch_m * 1000.0 - axial_build
    cooling_contact_area_m2 = math.pi * mean_diameter * basis.radial_flux_axial_limit_m
    heat_flux = basis.heat_rejection_kw / cooling_contact_area_m2
    conductor_length_m = 3.0 * config.turns_per_phase * config.parallel_paths * math.pi * mean_diameter * 1.18
    copper_mass = conductor_length_m * bare_area * 1.0e-6 * basis.copper_density_kg_m3
    copper_loss_proxy = basis.heat_rejection_kw * (current_density / basis.target_current_density_a_mm2) ** 2

    elec_pain = electrical_pain(config, frequency, line_current, path_current)
    ins_pain = insulation_pain(config, volts_per_turn, insulated_diameter)
    cool_pain = cooling_pain(heat_flux, cooling_area, current_density)
    packaging = clamp_pain(
        round(
            (
                pain_from_thresholds(max(0.0, -radial_margin), [0.0, 5.0, 15.0, 35.0])
                + pain_from_thresholds(max(0.0, -axial_margin), [0.0, 3.0, 10.0, 25.0])
                + pain_from_thresholds(radial_build, [95.0, 125.0, 155.0, 190.0])
            )
            / 3.0
        )
    )
    mech = clamp_pain(
        round(
            (
                pain_from_thresholds(frequency, [130.0, 260.0, 450.0, 700.0])
                + pain_from_thresholds(abs(pole_pitch - 110.0), [40.0, 80.0, 130.0, 220.0])
                + pain_from_thresholds(can_gap_rotor_sleeve, [12.0, 16.0, 22.0, 30.0])
            )
            / 3.0
        )
    )
    total = 2 * packaging + 2 * elec_pain + ins_pain + cool_pain + mech
    fit = "fits" if radial_margin >= 0.0 and axial_margin >= 0.0 else "does not fit"
    notes = []
    if 3.0 <= config.voltage_kv <= 6.6:
        notes.append("embedded-voltage sweet zone")
    if config.pole_count <= 4:
        notes.append("low frequency")
    if config.parallel_paths >= 4:
        notes.append("manageable path current")
    if radial_margin < 0.0:
        notes.append("radial overrun")
    return MotorResult(
        config=config,
        electrical_frequency_hz=frequency,
        line_current_a=line_current,
        phase_current_a=phase_current,
        path_current_a=path_current,
        phase_voltage_v=phase_voltage,
        volts_per_turn=volts_per_turn,
        bare_conductor_area_mm2=bare_area,
        bare_conductor_diameter_mm=bare_diameter,
        insulated_conductor_diameter_mm=insulated_diameter,
        total_insulated_copper_area_mm2=total_insulated_area,
        slot_window_area_mm2=slot_window_area,
        cooling_area_mm2=cooling_area,
        required_radial_build_mm=radial_build,
        required_axial_build_mm=axial_build,
        outer_diameter_m=outer_diameter,
        radial_margin_mm=radial_margin,
        axial_margin_mm=axial_margin,
        pole_pitch_mm=pole_pitch,
        current_density_a_mm2=current_density,
        cooling_heat_flux_kw_m2=heat_flux,
        copper_mass_kg=copper_mass,
        copper_loss_kw_proxy=copper_loss_proxy,
        electrical_pain=elec_pain,
        insulation_pain=ins_pain,
        cooling_pain=cool_pain,
        packaging_pain=packaging,
        mechanical_pain=mech,
        total_pain=total,
        fit_status=fit,
        notes=", ".join(notes),
    )


def axial_flux_result(config: SweepConfig, basis: StageMotorBasis) -> MotorResult:
    line_current = line_current_a(basis.power_per_stage_mw, config.voltage_kv, basis)
    phase_current = line_current
    path_current = phase_current / config.parallel_paths
    phase_voltage = config.voltage_kv * 1000.0 / math.sqrt(3.0)
    volts_per_turn = phase_voltage / config.turns_per_phase
    frequency = electrical_frequency_hz(basis.rpm, config.pole_count)
    bare_area, bare_diameter, insulated_diameter, insulated_area, current_density = conductor_dimensions(
        path_current, basis, config.insulation_build_mm
    )
    total_insulated_area = 3.0 * config.turns_per_phase * config.parallel_paths * insulated_area
    slot_window_area = total_insulated_area / config.fill_factor

    inner_diameter = basis.minimum_inner_service_bore_m
    outer_diameter = basis.motor_outer_diameter_limit_m
    active_face_area_mm2 = math.pi / 4.0 * (outer_diameter**2 - inner_diameter**2) * 1.0e6
    usable_window_fraction = 0.28
    face_count = 2.0
    available_window_area = active_face_area_mm2 * usable_window_fraction * face_count
    area_utilization = slot_window_area / available_window_area
    radial_active_width_mm = (outer_diameter - inner_diameter) * 500.0
    coil_window_width_mm = radial_active_width_mm * 0.58
    conductor_area_per_pole = slot_window_area / config.pole_count
    layer_count = max(1, math.ceil(conductor_area_per_pole / max(1.0, coil_window_width_mm * insulated_diameter)))
    coil_stack = layer_count * insulated_diameter * 1.12
    yoke_stack = 16.0
    rotor_disks = 18.0
    can_and_gaps = 10.0
    cooling_stack = 2.0 * config.cooling_allowance_mm
    axial_build = yoke_stack + rotor_disks + can_and_gaps + cooling_stack + coil_stack
    axial_margin = basis.axial_flux_axial_limit_m * 1000.0 - axial_build
    radial_margin = (basis.motor_outer_diameter_limit_m - outer_diameter) * 500.0
    pole_pitch = math.pi * 0.5 * (inner_diameter + outer_diameter) * 1000.0 / config.pole_count
    cooling_area = active_face_area_mm2 * min(0.20, 0.06 + config.cooling_allowance_mm / 100.0)
    cooling_contact_area_m2 = active_face_area_mm2 * 2.0 / 1.0e6
    heat_flux = basis.heat_rejection_kw / cooling_contact_area_m2
    mean_diameter = 0.5 * (inner_diameter + outer_diameter)
    conductor_length_m = 3.0 * config.turns_per_phase * config.parallel_paths * math.pi * mean_diameter * 1.35
    copper_mass = conductor_length_m * bare_area * 1.0e-6 * basis.copper_density_kg_m3
    copper_loss_proxy = basis.heat_rejection_kw * (current_density / basis.target_current_density_a_mm2) ** 2

    elec_pain = electrical_pain(config, frequency, line_current, path_current)
    ins_pain = insulation_pain(config, volts_per_turn, insulated_diameter)
    cool_pain = cooling_pain(heat_flux, cooling_area, current_density)
    area_pain = pain_from_thresholds(area_utilization, [0.45, 0.65, 0.85, 1.05])
    packaging = clamp_pain(
        round(
            (
                pain_from_thresholds(max(0.0, -axial_margin), [0.0, 3.0, 10.0, 25.0])
                + area_pain
                + (1 if radial_margin >= 10.0 else 2 if radial_margin >= 0.0 else 5)
                + pain_from_thresholds(axial_build, [65.0, 85.0, 105.0, 130.0])
            )
            / 4.0
        )
    )
    mech = clamp_pain(
        round(
            (
                pain_from_thresholds(frequency, [130.0, 260.0, 450.0, 700.0])
                + pain_from_thresholds(abs(pole_pitch - 95.0), [35.0, 70.0, 120.0, 200.0])
                + pain_from_thresholds(layer_count, [3.0, 5.0, 8.0, 12.0])
            )
            / 3.0
        )
    )
    total = 2 * packaging + 2 * elec_pain + ins_pain + cool_pain + mech
    fit = "fits" if area_utilization <= 1.0 and axial_margin >= 0.0 else "does not fit"
    notes = []
    if 3.0 <= config.voltage_kv <= 6.6:
        notes.append("embedded-voltage sweet zone")
    if area_utilization > 0.85:
        notes.append("face area tight")
    if axial_margin < 0.0:
        notes.append("axial overrun")
    if config.pole_count <= 4:
        notes.append("low frequency")
    return MotorResult(
        config=config,
        electrical_frequency_hz=frequency,
        line_current_a=line_current,
        phase_current_a=phase_current,
        path_current_a=path_current,
        phase_voltage_v=phase_voltage,
        volts_per_turn=volts_per_turn,
        bare_conductor_area_mm2=bare_area,
        bare_conductor_diameter_mm=bare_diameter,
        insulated_conductor_diameter_mm=insulated_diameter,
        total_insulated_copper_area_mm2=total_insulated_area,
        slot_window_area_mm2=slot_window_area,
        cooling_area_mm2=cooling_area,
        required_radial_build_mm=radial_active_width_mm,
        required_axial_build_mm=axial_build,
        outer_diameter_m=outer_diameter,
        radial_margin_mm=radial_margin,
        axial_margin_mm=axial_margin,
        pole_pitch_mm=pole_pitch,
        current_density_a_mm2=current_density,
        cooling_heat_flux_kw_m2=heat_flux,
        copper_mass_kg=copper_mass,
        copper_loss_kw_proxy=copper_loss_proxy,
        electrical_pain=elec_pain,
        insulation_pain=ins_pain,
        cooling_pain=cool_pain,
        packaging_pain=packaging,
        mechanical_pain=mech,
        total_pain=total,
        fit_status=fit,
        notes=", ".join(notes),
    )


def sweep_configs() -> list[SweepConfig]:
    configs: list[SweepConfig] = []
    topologies = ["radial_flux_annular", "axial_flux_disk"]
    pole_counts = [2, 4, 6, 8, 10, 12, 16, 20, 24, 32]
    voltages = [1.0, 3.3, 4.16, 6.6, 7.2, 10.0, 13.8]
    turns = [6, 8, 10, 12, 16, 20, 24, 32]
    parallel_paths = [2, 4, 6, 8]
    insulation_builds = [0.30, 0.50, 0.80, 1.20]
    fill_factors = [0.36, 0.42, 0.48]
    cooling_allowances = [4.0, 6.0, 8.0, 10.0]
    for topology in topologies:
        for pole_count in pole_counts:
            for voltage in voltages:
                for turn_count in turns:
                    for paths in parallel_paths:
                        for insulation in insulation_builds:
                            for fill in fill_factors:
                                for cooling in cooling_allowances:
                                    configs.append(
                                        SweepConfig(
                                            topology=topology,
                                            pole_count=pole_count,
                                            voltage_kv=voltage,
                                            turns_per_phase=turn_count,
                                            parallel_paths=paths,
                                            insulation_build_mm=insulation,
                                            fill_factor=fill,
                                            cooling_allowance_mm=cooling,
                                        )
                                    )
    return configs


def evaluate(config: SweepConfig, basis: StageMotorBasis) -> MotorResult:
    if config.topology == "radial_flux_annular":
        return radial_flux_result(config, basis)
    if config.topology == "axial_flux_disk":
        return axial_flux_result(config, basis)
    raise ValueError(f"Unknown topology: {config.topology}")


def sweep_results(basis: StageMotorBasis) -> list[MotorResult]:
    results = [evaluate(config, basis) for config in sweep_configs()]
    return sorted(
        results,
        key=lambda item: (
            item.fit_status != "fits",
            item.total_pain,
            item.electrical_pain,
            item.packaging_pain,
            item.config.voltage_kv,
            item.config.pole_count,
            item.required_axial_build_mm,
        ),
    )


def top_by_topology(results: list[MotorResult], topology: str, count: int = 10) -> list[MotorResult]:
    return [item for item in results if item.config.topology == topology and item.fit_status == "fits"][:count]


def result_row(result: MotorResult) -> list[str]:
    cfg = result.config
    return [
        cfg.topology,
        f"`{cfg.pole_count}`",
        f"`{fmt_voltage(cfg.voltage_kv)} kV`",
        f"`{result.electrical_frequency_hz:.0f} Hz`",
        f"`{cfg.turns_per_phase}`",
        f"`{cfg.parallel_paths}`",
        f"`{cfg.fill_factor:.2f}`",
        f"`{cfg.cooling_allowance_mm:.0f} mm`",
        f"`{result.line_current_a:.0f} A`",
        f"`{result.path_current_a:.0f} A`",
        f"`{result.volts_per_turn:.0f} V/turn`",
        f"`{result.insulated_conductor_diameter_mm:.1f} mm`",
        f"`{result.required_radial_build_mm:.1f} mm`",
        f"`{result.required_axial_build_mm:.1f} mm`",
        f"`{result.radial_margin_mm:.1f} mm`",
        f"`{result.axial_margin_mm:.1f} mm`",
        f"`{result.pole_pitch_mm:.1f} mm`",
        f"`{result.total_pain}`",
        result.notes,
    ]


def score_row(result: MotorResult) -> list[str]:
    return [
        result.config.topology,
        f"`{result.total_pain}`",
        f"`{result.electrical_pain}`",
        f"`{result.insulation_pain}`",
        f"`{result.cooling_pain}`",
        f"`{result.packaging_pain}`",
        f"`{result.mechanical_pain}`",
        result.fit_status,
    ]


def basis_rows(basis: StageMotorBasis) -> list[list[str]]:
    return [
        ["Source train power", f"`{basis.source_train_power_mw:.1f} MWe`"],
        ["Compressor stages / stage motors", f"`{basis.stage_count}`"],
        ["Per-stage motor power", f"`{basis.power_per_stage_mw:.2f} MWe`"],
        ["Motor speed", f"`{basis.rpm:.0f} RPM`"],
        ["Per-stage motor torque", f"`{basis.torque_per_stage_kn_m:.2f} kN-m`"],
        ["Power factor", f"`{basis.power_factor:.2f}`"],
        ["Motor efficiency", f"`{basis.motor_efficiency:.2f}`"],
        ["Per-stage heat rejection placeholder", f"`{basis.heat_rejection_kw:.0f} kWth`"],
        ["Hub outer diameter basis", f"`{basis.hub_outer_diameter_m:.3f} m`"],
        ["Motor OD limit after hub clearance", f"`{basis.motor_outer_diameter_limit_m:.3f} m`"],
        ["Minimum inner service bore", f"`{basis.minimum_inner_service_bore_m:.3f} m`"],
        ["Stage pitch basis", f"`{basis.stage_pitch_m * 1000.0:.0f} mm`"],
    ]


def selected_rows(result: MotorResult) -> list[list[str]]:
    cfg = result.config
    return [
        ["Topology", f"`{cfg.topology}`"],
        ["Pole count", f"`{cfg.pole_count}`"],
        ["Line voltage", f"`{fmt_voltage(cfg.voltage_kv)} kV`"],
        ["Electrical frequency", f"`{result.electrical_frequency_hz:.0f} Hz`"],
        ["Turns per phase", f"`{cfg.turns_per_phase}`"],
        ["Parallel paths", f"`{cfg.parallel_paths}`"],
        ["Line current", f"`{result.line_current_a:.0f} A`"],
        ["Current per path", f"`{result.path_current_a:.0f} A`"],
        ["Volts per turn", f"`{result.volts_per_turn:.0f} V/turn`"],
        ["Insulation build per side", f"`{cfg.insulation_build_mm:.2f} mm`"],
        ["Insulated conductor diameter", f"`{result.insulated_conductor_diameter_mm:.1f} mm`"],
        ["Cooling allowance", f"`{cfg.cooling_allowance_mm:.1f} mm`"],
        ["Fill factor", f"`{cfg.fill_factor:.2f}`"],
        ["Required radial build", f"`{result.required_radial_build_mm:.1f} mm`"],
        ["Required axial build", f"`{result.required_axial_build_mm:.1f} mm`"],
        ["Radial margin", f"`{result.radial_margin_mm:.1f} mm`"],
        ["Axial margin", f"`{result.axial_margin_mm:.1f} mm`"],
        ["Pole pitch", f"`{result.pole_pitch_mm:.1f} mm`"],
        ["Cooling heat flux proxy", f"`{result.cooling_heat_flux_kw_m2:.0f} kW/m2`"],
        ["Copper mass placeholder", f"`{result.copper_mass_kg:.1f} kg`"],
        ["Total pain score", f"`{result.total_pain}`"],
    ]


def render_markdown() -> str:
    basis = StageMotorBasis()
    results = sweep_results(basis)
    radial_top = top_by_topology(results, "radial_flux_annular")
    axial_top = top_by_topology(results, "axial_flux_disk")
    selected = radial_top[0]
    axial_selected = axial_top[0]

    sweep_input_rows = [
        ["Topologies", "`radial_flux_annular`, `axial_flux_disk`"],
        ["Pole counts", "`2`, `4`, `6`, `8`, `10`, `12`, `16`, `20`, `24`, `32`"],
        ["Line voltages", "`1.0`, `3.3`, `4.16`, `6.6`, `7.2`, `10.0`, `13.8 kV`"],
        ["Turns per phase", "`6`, `8`, `10`, `12`, `16`, `20`, `24`, `32`"],
        ["Parallel paths", "`2`, `4`, `6`, `8`"],
        ["Insulation build per side", "`0.30`, `0.50`, `0.80`, `1.20 mm`"],
        ["Slot/window fill factors", "`0.36`, `0.42`, `0.48`"],
        ["Cooling allowance", "`4`, `6`, `8`, `10 mm`"],
    ]

    return f"""# Brayton Compressor Embedded Stage Motor Pole Sizing

Serial: `{basis.serial}`
Status: `draft`
Source artifacts: `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000031`

## Purpose

This artifact screens compact pole, winding, voltage, insulation, and cooling layouts for the embedded per-stage motor concept attached to the `17` stage `6x4` compressor candidate.

It compares two conceptual topologies:

- radial-flux annular motor packaged inside the compressor hub envelope;
- axial-flux disk motor packaged inside the same stage cassette pitch.

## Boundary

This is a public-safe packaging calculator. It is not a motor electromagnetic design, winding design, insulation coordination study, thermal design, vendor selection, safety-class electrical design, or CAD release.

The calculations use geometric and electrical proxies to identify configurations worth deeper motor design. They do not prove torque density, magnetic loading, loss, vibration, manufacturability, or insulation life.

## Per-Stage Motor Basis

{md_table(["Quantity", "Value"], basis_rows(basis))}

Electrical current uses:

```text
I_line = P / (sqrt(3) * V_line * PF * eta)
```

Torque uses:

```text
T = P / omega
omega = 2 * pi * RPM / 60
```

## Sweep Inputs

{md_table(["Input", "Values"], sweep_input_rows)}

## Packaging Models

Radial-flux annular model:

```text
radial build = stator yoke
             + tooth / liner allowance
             + winding radial height
             + cooling allowance
             + insulation build
             + can / airgap / rotor sleeve allowance
```

Axial-flux disk model:

```text
axial build = stator back iron
            + rotor disk allowance
            + can / gap allowance
            + cooling plates
            + estimated pancake coil stack
```

Both models include conductor insulation diameter, turns per phase, parallel paths, fill factor, cooling allowance, pole pitch, electrical frequency, and line voltage.

## Radial-Flux Top Candidates

{md_table(["Topology", "Poles", "Voltage", "Freq.", "Turns", "Paths", "Fill", "Cool", "Line Current", "Path Current", "Volts/Turn", "Ins. Dia.", "Radial Build", "Axial Build", "Radial Margin", "Axial Margin", "Pole Pitch", "Pain", "Notes"], [result_row(item) for item in radial_top])}

## Axial-Flux Top Candidates

{md_table(["Topology", "Poles", "Voltage", "Freq.", "Turns", "Paths", "Fill", "Cool", "Line Current", "Path Current", "Volts/Turn", "Ins. Dia.", "Radial Build", "Axial Build", "Radial Margin", "Axial Margin", "Pole Pitch", "Pain", "Notes"], [result_row(item) for item in axial_top])}

## Cross-Topology Comparison

{md_table(["Topology", "Total Pain", "Electrical", "Insulation", "Cooling", "Packaging", "Mechanical", "Fit"], [score_row(selected), score_row(axial_selected)])}

The radial-flux candidates tend to integrate more naturally with the annular hub volume because they spend radial build and preserve most of the stage axial pitch. The axial-flux candidates can use large disk face area, but they spend axial stack thickness inside a `110 mm` stage pitch and become sensitive to coil-layer count.

## Recommended Compact Configuration

Carry the best radial-flux annular configuration as the first embedded stage motor packaging target:

{md_table(["Field", "Selected Value"], selected_rows(selected))}

This result supports the earlier intuition that `3.3-6.6 kV` is the useful embedded motor voltage range. It keeps line current far below the low-voltage case without forcing `10-13.8 kV` insulation into every cassette.

The selected pole count is also intentionally low. At `6,500 RPM`, electrical frequency rises quickly with pole count:

```text
f_e = RPM * poles / 120
```

High pole counts improve pole-pitch granularity but drive frequency, switching, loss, and slot-pitch pain upward. This first screen therefore favors a low-pole, medium-voltage, multi-parallel-path winding.

## Axial-Flux Alternate

The best axial-flux result is:

{md_table(["Field", "Selected Value"], selected_rows(axial_selected))}

Carry axial flux as an alternate if later mechanical packaging strongly favors shorter radial build or if the stage cassette can allocate more axial thickness to the motor. It should not replace radial flux as the first hub-integrated baseline until a real electromagnetic and thermal model proves the axial stack can fit without stealing compressor row spacing.

## Follow-On Requirements

- Replace the packing proxy with an electromagnetic sizing model for air-gap flux density, shear stress, tooth/yoke saturation, and torque density.
- Replace the insulation proxy with a reviewed medium-voltage insulation system and partial-discharge screen.
- Replace the cooling proxy with a fluorocarbon-oil thermal network, heat exchanger, pump, and fault model.
- Couple motor rotor/stator mass and airgap tolerances back into the rotor-dynamic model.
- Add CAD envelope placeholders only after radial and axial stack dimensions are reviewed.

## Finding

For the `17` stage embedded stage motor concept, the first compact manageable configuration is a radial-flux annular stage motor in the `3.3-6.6 kV` class with low pole count and multiple parallel paths.

The first candidate to carry forward is:

```text
topology: radial_flux_annular
power: {basis.power_per_stage_mw:.2f} MWe per stage
speed: {basis.rpm:.0f} RPM
torque: {basis.torque_per_stage_kn_m:.2f} kN-m per stage
voltage: {fmt_voltage(selected.config.voltage_kv)} kV
poles: {selected.config.pole_count}
electrical frequency: {selected.electrical_frequency_hz:.0f} Hz
line current: {selected.line_current_a:.0f} A
path current: {selected.path_current_a:.0f} A
required radial build: {selected.required_radial_build_mm:.1f} mm
required axial build: {selected.required_axial_build_mm:.1f} mm
```
"""


def write_report(output_path: Path) -> None:
    output_path.write_text(render_markdown(), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-embedded-stage-motor-pole-sizing.md"),
        help="Markdown report path to write.",
    )
    args = parser.parse_args()
    write_report(args.output)
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
