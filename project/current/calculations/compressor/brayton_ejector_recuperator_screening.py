"""Generate Brayton ejector-recuperator screening report.

This is a public-safe balance-of-plant thermodynamic screen. It compares a
hot-helium motive ejector concept against the current cold compressor plus
recuperator Brayton loop basis. It does not define reactor internals,
build-ready ejector geometry, compressor blades, vendor data, or procedures.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from pathlib import Path


GAMMA = 1.66
CP_J_PER_KG_K = 5193.0
R_J_PER_KG_K = 2077.0
ETA_C = 0.85
MDOT_TOTAL_KG_S = 550.0
LOW_PRESSURE_MPA = 3.75
HIGH_PRESSURE_MPA = 7.50
T_COLD_INLET_K = 325.0
T_COMPRESSOR_DISCHARGE_K = 446.0
T_REACTOR_INLET_TARGET_K = 900.0
T_TURBINE_INLET_K = 1600.0
T_TURBINE_EXHAUST_K = 1253.0
BASELINE_RUNNING_COMPRESSORS = 6
BASELINE_TOTAL_COMPRESSOR_MWE = 347.0


@dataclass(frozen=True)
class HotMotiveCase:
    motive_pressure_ratio: float

    @property
    def motive_discharge_pressure_mpa(self) -> float:
        return LOW_PRESSURE_MPA * self.motive_pressure_ratio

    @property
    def hot_discharge_temperature_k(self) -> float:
        return compressor_outlet_temperature(T_TURBINE_EXHAUST_K, self.motive_pressure_ratio)

    @property
    def hot_specific_work_mj_kg(self) -> float:
        return CP_J_PER_KG_K * (self.hot_discharge_temperature_k - T_TURBINE_EXHAUST_K) / 1e6

    @property
    def primary_motive_fraction(self) -> float:
        return motive_fraction(T_COLD_INLET_K, self.hot_discharge_temperature_k)

    @property
    def primary_hot_flow_kg_s(self) -> float:
        return MDOT_TOTAL_KG_S * self.primary_motive_fraction

    @property
    def primary_suction_flow_kg_s(self) -> float:
        return MDOT_TOTAL_KG_S - self.primary_hot_flow_kg_s

    @property
    def primary_entrainment_ratio(self) -> float:
        return self.primary_suction_flow_kg_s / self.primary_hot_flow_kg_s

    @property
    def primary_hot_compressor_mwe(self) -> float:
        return self.primary_hot_flow_kg_s * self.hot_specific_work_mj_kg

    @property
    def after_cold_compression_motive_fraction(self) -> float:
        return motive_fraction(T_COMPRESSOR_DISCHARGE_K, self.hot_discharge_temperature_k)

    @property
    def after_cold_compression_hot_flow_kg_s(self) -> float:
        return MDOT_TOTAL_KG_S * self.after_cold_compression_motive_fraction

    @property
    def after_cold_compression_cold_flow_kg_s(self) -> float:
        return MDOT_TOTAL_KG_S - self.after_cold_compression_hot_flow_kg_s

    @property
    def after_cold_compression_hot_power_mwe(self) -> float:
        return self.after_cold_compression_hot_flow_kg_s * self.hot_specific_work_mj_kg

    @property
    def after_cold_compression_cold_power_mwe(self) -> float:
        return self.after_cold_compression_cold_flow_kg_s * baseline_cold_specific_work_mj_kg()

    @property
    def after_cold_compression_total_power_mwe(self) -> float:
        return self.after_cold_compression_hot_power_mwe + self.after_cold_compression_cold_power_mwe

    @property
    def pressure_note(self) -> str:
        if self.motive_pressure_ratio <= 2.0:
            return "No motive pressure margin after losses."
        if self.motive_pressure_ratio <= 3.0:
            return "Has pressure head, but hot machine is severe."
        return "More pressure head, worse hot-compressor penalty."


def compressor_outlet_temperature(inlet_temperature_k: float, pressure_ratio: float) -> float:
    t2s = inlet_temperature_k * pressure_ratio ** ((GAMMA - 1.0) / GAMMA)
    return inlet_temperature_k + (t2s - inlet_temperature_k) / ETA_C


def baseline_cold_specific_work_mj_kg() -> float:
    t2 = compressor_outlet_temperature(T_COLD_INLET_K, HIGH_PRESSURE_MPA / LOW_PRESSURE_MPA)
    return CP_J_PER_KG_K * (t2 - T_COLD_INLET_K) / 1e6


def motive_fraction(cold_temperature_k: float, hot_temperature_k: float) -> float:
    return (T_REACTOR_INLET_TARGET_K - cold_temperature_k) / (hot_temperature_k - cold_temperature_k)


def recuperator_duty_mwth() -> float:
    return MDOT_TOTAL_KG_S * CP_J_PER_KG_K * (T_REACTOR_INLET_TARGET_K - T_COMPRESSOR_DISCHARGE_K) / 1e6


def hot_side_outlet_for_baseline_k() -> float:
    return T_TURBINE_EXHAUST_K - (T_REACTOR_INLET_TARGET_K - T_COMPRESSOR_DISCHARGE_K)


def effective_recuperator_fraction() -> float:
    return (T_REACTOR_INLET_TARGET_K - T_COMPRESSOR_DISCHARGE_K) / (
        T_TURBINE_EXHAUST_K - T_COMPRESSOR_DISCHARGE_K
    )


def row(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def fmt(value: float, digits: int = 0) -> str:
    return f"{value:.{digits}f}"


def score_rows(cases: list[HotMotiveCase]) -> list[list[str]]:
    rows = [
        [
            "Baseline cold compression plus recuperator",
            "`2`",
            "`3`",
            "`5`",
            "`1`",
            "`1`",
            "`2`",
            "`14`",
            "Large recuperator is the dominant hardware penalty, but the thermodynamic architecture is clean.",
        ]
    ]
    for case in cases:
        if case.motive_pressure_ratio == 2.0:
            control_pain = 5
            note = "Rejected as primary ejector because motive pressure only equals the target discharge pressure before losses."
        elif case.motive_pressure_ratio == 3.0:
            control_pain = 4
            note = "Retain only as a possible small trim or startup concept; primary duty is too expensive."
        else:
            control_pain = 4
            note = "Extra motive pressure does not rescue the power or hot-material penalty."

        total = 2 + 5 + 2 + 5 + control_pain + 5
        rows.append(
            [
                f"Ejector primary, motive PR `{case.motive_pressure_ratio:.0f}`",
                "`2`",
                "`5`",
                "`2`",
                "`5`",
                f"`{control_pain}`",
                "`5`",
                f"`{total}`",
                note,
            ]
        )
    return rows


def render_report() -> str:
    cases = [HotMotiveCase(pr) for pr in (2.0, 3.0, 4.0)]
    baseline_t2 = compressor_outlet_temperature(T_COLD_INLET_K, HIGH_PRESSURE_MPA / LOW_PRESSURE_MPA)
    baseline_work = baseline_cold_specific_work_mj_kg()
    baseline_power = MDOT_TOTAL_KG_S * baseline_work
    hot_out = hot_side_outlet_for_baseline_k()
    recup_duty = recuperator_duty_mwth()
    recup_fraction = effective_recuperator_fraction()

    lines: list[str] = [
        "# Brayton Ejector Recuperator Screening",
        "",
        "Serial: `TF-CALC-000023`",
        "Status: rejected",
        "Source artifacts: `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-SPEC-000006`, `TF-SPEC-000007`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000015`",
        "Disposition: rejected as a primary Brayton loop compressor / recuperator replacement; retained only as a small side-stream or transient-control footnote.",
        "",
        "## Table Of Contents",
        "",
        "- [Purpose](#purpose)",
        "- [Boundary](#boundary)",
        "- [Disposition](#disposition)",
        "- [Concept](#concept)",
        "- [Baseline](#baseline)",
        "- [Equations](#equations)",
        "- [Hot Motive Compressor Sweep](#hot-motive-compressor-sweep)",
        "- [Motive Fraction](#motive-fraction)",
        "- [Alternate Recuperator-Only Interpretation](#alternate-recuperator-only-interpretation)",
        "- [Pain Score](#pain-score)",
        "- [Finding](#finding)",
        "- [Required Follow-On Work](#required-follow-on-work)",
        "",
        "## Purpose",
        "",
        "This report screens a proposed hot-gas ejector / recuperator concept for the closed helium Brayton loop.",
        "",
        "The concept asks whether hot turbine exhaust helium can be recompressed as a motive stream, injected through an ejector, entrain colder helium, preheat it by direct mixing, and reduce the count or electrical drive burden of the main inlet compressor package.",
        "",
        "The goal is not to design an ejector. The goal is to decide whether the concept is promising enough to displace the current cold electric compressor plus high-temperature recuperator architecture.",
        "",
        "## Boundary",
        "",
        "This is a public-safe balance-of-plant calculation. It uses only loop-level pressures, temperatures, mass flows, ideal-gas helium properties, and qualitative component pain scores.",
        "",
        "It does not define reactor internals, fuel details, neutronics, burnup, criticality, controlled vendor data, build-ready compressor geometry, build-ready ejector geometry, operational procedures, or safety-class design information.",
        "",
        "## Disposition",
        "",
        "This concept is marked `rejected` for the main Brayton loop compressor / recuperator architecture.",
        "",
        "The rejection applies to full-loop or primary-duty use. A future controls study may still cite this artifact if it wants to evaluate a small side-stream ejector for startup warmup, anti-surge recycle, trim, or transient thermal management.",
        "",
        "## Concept",
        "",
        "The screened concept is:",
        "",
        "```text",
        "Turbine exhaust at about 3.75 MPa and 1253 K",
        "-> hot motive compressor",
        "-> ejector motive nozzle",
        "-> direct mixing with colder low-side helium",
        "-> diffuser toward reactor-inlet pressure and temperature",
        "```",
        "",
        "Two interpretations are checked:",
        "",
        "- Primary ejector compressor / preheater: cold suction helium enters the ejector near `325 K` and `3.75 MPa`; the ejector is expected to both compress and preheat the mixed stream toward `7.5 MPa` and `900 K`.",
        "- Recuperator-only replacement: the normal cold compressors remain, and direct hot-gas mixing replaces the helium-to-helium recuperator after cold compression.",
        "",
        "## Baseline",
        "",
        row(["Quantity", "Value"]),
        row(["---", "---:"]),
        row(["Working fluid", "`helium`"]),
        row(["Total loop mass flow", f"`{MDOT_TOTAL_KG_S:.0f} kg/s`"]),
        row(["Low-side pressure", f"`{LOW_PRESSURE_MPA:.2f} MPa`"]),
        row(["High-side / reactor-inlet pressure", f"`{HIGH_PRESSURE_MPA:.2f} MPa`"]),
        row(["Cold compressor inlet", f"`{T_COLD_INLET_K:.0f} K`"]),
        row(["Cold compressor discharge estimate", f"`{baseline_t2:.0f} K`"]),
        row(["Reactor inlet target", f"`{T_REACTOR_INLET_TARGET_K:.0f} K`"]),
        row(["Turbine inlet basis", f"`{T_TURBINE_INLET_K:.0f} K`"]),
        row(["Turbine exhaust basis", f"`{T_TURBINE_EXHAUST_K:.0f} K`"]),
        row(["Baseline cold compressor specific work", f"`{baseline_work:.3f} MJ/kg`"]),
        row(["Baseline total compressor power", f"`{baseline_power:.0f} MWe`"]),
        row(["Current component-spec compressor count", f"`{BASELINE_RUNNING_COMPRESSORS} running trains`"]),
        row(["Baseline recuperator duty to reach 900 K", f"`{recup_duty:.0f} MWth`"]),
        row(["Baseline recuperator hot-side outlet if cold side reaches 900 K", f"`{hot_out:.0f} K`"]),
        row(["Effective recuperator fraction for 900 K target", f"`{recup_fraction * 100.0:.0f}%`"]),
        "",
        "The baseline recuperator is thermally severe in plant-scale hardware terms: it moves about `1.3 GWth` between two helium streams, with the hot side entering near `1250 K`. The ejector concept is worth screening because it attacks that hardware burden directly.",
        "",
        "## Equations",
        "",
        "```text",
        "T2s = T1 * PR^((gamma - 1) / gamma)",
        "T2 = T1 + (T2s - T1) / eta_c",
        "w_c = cp * (T2 - T1)",
        "f_motive = (T_mixed - T_cold) / (T_hot_motive - T_cold)",
        "P_hot = mdot_total * f_motive * w_hot",
        "```",
        "",
        "Assumptions:",
        "",
        row(["Assumption", "Value"]),
        row(["---", "---:"]),
        row(["Helium `gamma`", f"`{GAMMA:.2f}`"]),
        row(["Helium `cp`", f"`{CP_J_PER_KG_K:.0f} J/kg-K`"]),
        row(["Helium `R`", f"`{R_J_PER_KG_K:.0f} J/kg-K`"]),
        row(["Compressor isentropic efficiency", f"`{ETA_C:.2f}`"]),
        row(["Ejector pressure recovery", "`not credited` in the power table"]),
        row(["Mixer heat loss", "`0` in the energy balance"]),
        row(["Direct-mixing pressure loss", "`not modeled`; carried as risk"]),
        "",
        "No ejector efficiency credit is taken. Real ejector losses would make the primary-ejector cases worse than this screening table.",
        "",
        "## Hot Motive Compressor Sweep",
        "",
        "The hot motive compressor starts from turbine exhaust rather than from cooled compressor-inlet helium. For the same pressure ratio, that makes compressor work scale roughly with inlet absolute temperature.",
        "",
        row(
            [
                "Motive PR",
                "Motive Discharge Pressure",
                "Hot Compressor Discharge",
                "Hot Specific Work",
                "Pressure Note",
            ]
        ),
        row(["---:", "---:", "---:", "---:", "---"]),
    ]

    for case in cases:
        lines.append(
            row(
                [
                    f"`{case.motive_pressure_ratio:.0f}`",
                    f"`{case.motive_discharge_pressure_mpa:.2f} MPa`",
                    f"`{fmt(case.hot_discharge_temperature_k)} K`",
                    f"`{case.hot_specific_work_mj_kg:.3f} MJ/kg`",
                    case.pressure_note,
                ]
            )
        )

    lines.extend(
        [
            "",
            "The `PR = 2` case already heats the motive stream above the nominal turbine inlet temperature and has no pressure margin to entrain, mix, and diffuse to `7.5 MPa` after losses. The `PR = 3` and `PR = 4` cases add pressure head but push the hot compressor discharge temperature into an even more severe range.",
            "",
            "## Motive Fraction",
            "",
            "For the primary-ejector interpretation, the cold suction stream is assumed to enter at the current compressor-inlet temperature, `325 K`. The table asks how much hot motive flow is needed to direct-mix the final reactor-inlet stream to `900 K`.",
            "",
            row(
                [
                    "Motive PR",
                    "Motive Fraction",
                    "Hot Motive Flow",
                    "Cold Suction Flow",
                    "Suction / Motive",
                    "Hot Compressor Power",
                    "Delta Vs Baseline",
                ]
            ),
            row(["---:", "---:", "---:", "---:", "---:", "---:", "---:"]),
        ]
    )

    for case in cases:
        delta = case.primary_hot_compressor_mwe - baseline_power
        lines.append(
            row(
                [
                    f"`{case.motive_pressure_ratio:.0f}`",
                    f"`{case.primary_motive_fraction * 100.0:.0f}%`",
                    f"`{case.primary_hot_flow_kg_s:.0f} kg/s`",
                    f"`{case.primary_suction_flow_kg_s:.0f} kg/s`",
                    f"`{case.primary_entrainment_ratio:.2f}`",
                    f"`{case.primary_hot_compressor_mwe:.0f} MWe`",
                    f"`+{delta:.0f} MWe`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "This is the central result. Even before ejector losses, the hot motive compressor alone is worse than the entire baseline compressor package. The concept saves the recuperator core, but it buys that by spending more electric compressor work in a much hotter machine.",
            "",
            "## Alternate Recuperator-Only Interpretation",
            "",
            "If the ordinary cold compressors remain and the ejector only replaces the recuperator with direct hot-gas mixing after cold compression, the result is also unfavorable.",
            "",
            row(
                [
                    "Motive PR",
                    "Motive Fraction After Cold Compression",
                    "Hot Motive Power",
                    "Remaining Cold Compression Power",
                    "Total Compressor Power",
                    "Delta Vs Baseline",
                ]
            ),
            row(["---:", "---:", "---:", "---:", "---:", "---:"]),
        ]
    )

    for case in cases:
        delta = case.after_cold_compression_total_power_mwe - baseline_power
        lines.append(
            row(
                [
                    f"`{case.motive_pressure_ratio:.0f}`",
                    f"`{case.after_cold_compression_motive_fraction * 100.0:.0f}%`",
                    f"`{case.after_cold_compression_hot_power_mwe:.0f} MWe`",
                    f"`{case.after_cold_compression_cold_power_mwe:.0f} MWe`",
                    f"`{case.after_cold_compression_total_power_mwe:.0f} MWe`",
                    f"`+{delta:.0f} MWe`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "That version keeps most of the cold compressor hardware and adds a new hot compressor train. It removes recuperator surface area but increases electrical drive load and creates a direct-mixing control problem.",
            "",
            "## Pain Score",
            "",
            "Pain scores are qualitative first-pass values from `1` low pain to `5` severe pain. They are not a validated optimizer.",
            "",
            row(
                [
                    "Architecture",
                    "Compressor Count",
                    "Electrical Drive",
                    "Recuperator Hardware",
                    "Hot Compressor",
                    "Ejector / Controls",
                    "Cycle Risk",
                    "Total",
                    "Decision Note",
                ]
            ),
            row(["---", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---"]),
        ]
    )

    for values in score_rows(cases):
        lines.append(row(values))

    lines.extend(
        [
            "",
            "The ejector cases reduce the recuperator hardware score, but they do not reduce total plant pain. The pain moves into a hot, high-power compressor, an ejector/diffuser that must recover high pressure in helium, and a direct-mixing control surface that changes reactor-inlet temperature by changing recirculation fraction.",
            "",
            "## Finding",
            "",
            "Concept disposition: `rejected` for primary Brayton loop compressor / recuperator service.",
            "",
            "Do not replace the primary recuperator and cold compressor package with the hot-gas ejector concept in the current Brayton loop baseline.",
            "",
            "Reasons:",
            "",
            "- The motive stream must be a large fraction of total loop flow: about `29-41%` of the `550 kg/s` loop flow in the primary-ejector cases.",
            "- Compressing helium at `1253 K` costs about `2.4-5.6 MJ/kg`, versus about `0.63 MJ/kg` for the current cold compressor basis.",
            "- The hot motive compressor alone screens at about `550-885 MWe`, compared with about `347 MWe` for the full baseline compressor package.",
            "- The only pressure-ratio case that is close to baseline pressure has no practical ejector pressure margin after nozzle, mixing, and diffuser losses.",
            "- Higher motive pressure ratios give more ejector head but create hot compressor discharge temperatures of roughly `2060-2340 K` in this ideal-gas screen.",
            "- Direct mixing avoids recuperator surface area but destroys temperature separation that a recuperator uses more reversibly.",
            "",
            "The concept may remain as a small side-stream trim, startup warmup, anti-surge recycle, or transient thermal-management idea if a later controls study identifies a narrow use case. It should not be advanced as the main compressor / recuperator replacement without a new cycle reason that overcomes the hot-compression penalty.",
            "",
            "## Required Follow-On Work",
            "",
            "- Keep the baseline high-effectiveness recuperator as the primary architecture while cycle reconciliation continues.",
            "- Do not spend further primary-architecture design effort on this ejector concept unless a later whole-cycle model changes the hot-compression penalty by a large margin.",
            "- If the ejector idea is revisited, restrict it to small side-stream fractions first, not full-loop compression duty.",
            "- Add real helium property tables before any second-pass thermal claims.",
            "- Add an ejector-efficiency and diffuser-pressure-recovery model only if a credible non-primary use case is identified.",
            "- Reconcile recuperator effectiveness, reactor-inlet target temperature, turbine exhaust temperature, and pressure losses in one whole-cycle model.",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> None:
    output_path = Path(__file__).with_name("brayton-ejector-recuperator-screening.md")
    output_path.write_text(render_report(), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
