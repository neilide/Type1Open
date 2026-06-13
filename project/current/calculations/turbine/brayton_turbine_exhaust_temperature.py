from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


GAMMA = 1.66
CP_J_PER_KG_K = 5193.0
R_J_PER_KG_K = 2077.0
P_IN_PA = 7.5e6
P_OUT_PA = 3.75e6
MDOT_TOTAL_KG_S = 550.0
TRAIN_COUNT = 3
T_COMPRESSOR_DISCHARGE_K = 446.0
T_REACTOR_INLET_TARGET_K = 900.0


@dataclass(frozen=True)
class TurbinePoint:
    turbine_inlet_k: float
    pressure_ratio: float
    eta_t: float

    @property
    def p_out_pa(self) -> float:
        return P_IN_PA / self.pressure_ratio

    @property
    def t_out_s_k(self) -> float:
        return self.turbine_inlet_k * (1.0 / self.pressure_ratio) ** ((GAMMA - 1.0) / GAMMA)

    @property
    def t_out_k(self) -> float:
        return self.turbine_inlet_k - self.eta_t * (self.turbine_inlet_k - self.t_out_s_k)

    @property
    def specific_work_mj_per_kg(self) -> float:
        return CP_J_PER_KG_K * (self.turbine_inlet_k - self.t_out_k) / 1e6

    @property
    def total_gross_mwe(self) -> float:
        return MDOT_TOTAL_KG_S * self.specific_work_mj_per_kg

    @property
    def per_train_gross_mwe(self) -> float:
        return self.total_gross_mwe / TRAIN_COUNT

    @property
    def inlet_density_kg_m3(self) -> float:
        return P_IN_PA / (R_J_PER_KG_K * self.turbine_inlet_k)

    @property
    def exhaust_density_kg_m3(self) -> float:
        return self.p_out_pa / (R_J_PER_KG_K * self.t_out_k)

    @property
    def inlet_volumetric_flow_per_train_m3_s(self) -> float:
        return (MDOT_TOTAL_KG_S / TRAIN_COUNT) / self.inlet_density_kg_m3

    @property
    def exhaust_volumetric_flow_per_train_m3_s(self) -> float:
        return (MDOT_TOTAL_KG_S / TRAIN_COUNT) / self.exhaust_density_kg_m3

    @property
    def recuperator_hot_out_if_reactor_inlet_900_k(self) -> float:
        cold_lift = T_REACTOR_INLET_TARGET_K - T_COMPRESSOR_DISCHARGE_K
        return self.t_out_k - cold_lift

    @property
    def effective_recuperator_fraction_for_900_k_reactor_inlet(self) -> float:
        return (T_REACTOR_INLET_TARGET_K - T_COMPRESSOR_DISCHARGE_K) / (
            self.t_out_k - T_COMPRESSOR_DISCHARGE_K
        )


def row(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def fmt(value: float, digits: int = 0) -> str:
    return f"{value:.{digits}f}"


def make_report() -> str:
    nominal_points = [TurbinePoint(t_in, 2.0, 0.90) for t_in in (1500.0, 1600.0, 1700.0)]
    efficiency_points = [TurbinePoint(1600.0, 2.0, eta) for eta in (0.86, 0.88, 0.90, 0.92)]
    pressure_points = [TurbinePoint(1600.0, pr, 0.90) for pr in (1.8, 2.0, 2.2, 2.4)]
    nominal = TurbinePoint(1600.0, 2.0, 0.90)

    lines: list[str] = [
        "# Brayton Turbine Exhaust Temperature First-Pass Calculation",
        "",
        "Serial: `TF-CALC-000015`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000006`, `TF-CALC-000001`, `TF-CALC-000011`, `TF-CALC-000014`",
        "",
        "## Table Of Contents",
        "",
        "- [Purpose](#purpose)",
        "- [Boundary](#boundary)",
        "- [Inputs](#inputs)",
        "- [Equations](#equations)",
        "- [Nominal Exhaust Temperature](#nominal-exhaust-temperature)",
        "- [Turbine Inlet Temperature Sweep](#turbine-inlet-temperature-sweep)",
        "- [Efficiency Sensitivity](#efficiency-sensitivity)",
        "- [Pressure Ratio Sensitivity](#pressure-ratio-sensitivity)",
        "- [Recuperator And Heat Rejection Implication](#recuperator-and-heat-rejection-implication)",
        "- [Finding](#finding)",
        "- [Required Follow-On Work](#required-follow-on-work)",
        "",
        "## Purpose",
        "",
        "This report sharpens the turbine exhaust temperature placeholder for the Civilization Engine closed helium Brayton loop so downstream recuperator and heat-rejection models have a better first-pass hot-side inlet value.",
        "",
        "The previous broad `950-1,100 K` turbine exhaust placeholder is not carried forward as the active calculation value. Under the current `2:1` turbine pressure ratio and helium assumptions, the exhaust temperature is materially hotter.",
        "",
        "This report is a public-safe thermodynamic calculation. It is not a turbine map, build-ready turbine design, operational procedure, safety case, licensing basis, or heat-exchanger procurement specification.",
        "",
        "## Boundary",
        "",
        "This calculation only treats the closed helium Brayton power-conversion loop at the public-safe balance-of-plant level. It does not define restricted reactor internals, fuel details, neutronics, burnup, criticality, safeguards-sensitive layouts, or controlled vendor data.",
        "",
        "## Inputs",
        "",
        row(["Quantity", "Value"]),
        row(["---", "---:"]),
        row(["Working fluid", "`helium`"]),
        row(["Turbine inlet pressure", "`7.5 MPa`"]),
        row(["Turbine exhaust pressure", "`3.75 MPa` at nominal `2:1` pressure ratio"]),
        row(["Nominal turbine pressure ratio", "`2.0`"]),
        row(["Nominal turbine inlet temperature", "`1600 K`"]),
        row(["Turbine inlet sweep", "`1500-1700 K`"]),
        row(["Turbine isentropic efficiency placeholder", "`0.90` nominal"]),
        row(["Helium `gamma`", f"`{GAMMA:.2f}`"]),
        row(["Helium `cp`", f"`{CP_J_PER_KG_K:.0f} J/kg-K`"]),
        row(["Helium `R`", f"`{R_J_PER_KG_K:.0f} J/kg-K`"]),
        row(["Total loop mass flow", f"`{MDOT_TOTAL_KG_S:.0f} kg/s`"]),
        row(["Preferred turbine-generator train count", f"`{TRAIN_COUNT}`"]),
        row(["Mass flow per turbine train", f"`{MDOT_TOTAL_KG_S / TRAIN_COUNT:.0f} kg/s`"]),
        "",
        "## Equations",
        "",
        "```text",
        "T_out_s = T_in * (P_out / P_in)^((gamma - 1) / gamma)",
        "T_out = T_in - eta_t * (T_in - T_out_s)",
        "w_t = cp * (T_in - T_out)",
        "P_train = mdot_train * w_t",
        "rho = P / (R * T)",
        "```",
        "",
        "## Nominal Exhaust Temperature",
        "",
        "For the current nominal case:",
        "",
        "```text",
        "T_in = 1600 K",
        "P_in = 7.5 MPa",
        "P_out = 3.75 MPa",
        "pressure ratio = 2.0",
        "eta_t = 0.90",
        "",
        f"T_out_s = {nominal.t_out_s_k:.0f} K",
        f"T_out = {nominal.t_out_k:.0f} K",
        f"w_t = {nominal.specific_work_mj_per_kg:.3f} MJ/kg",
        f"P_train = {nominal.per_train_gross_mwe:.0f} MWe",
        "```",
        "",
        "Nominal first-pass turbine exhaust temperature:",
        "",
        "```text",
        f"Turbine exhaust temperature: {nominal.t_out_k:.0f} K",
        "```",
        "",
        "## Turbine Inlet Temperature Sweep",
        "",
        row([
            "Turbine Inlet",
            "Isentropic Exhaust",
            "Actual Exhaust",
            "Specific Work",
            "Gross Power Per Train",
            "Exhaust Volumetric Flow Per Train",
        ]),
        row(["---:", "---:", "---:", "---:", "---:", "---:"]),
    ]

    for point in nominal_points:
        lines.append(
            row(
                [
                    f"`{fmt(point.turbine_inlet_k)} K`",
                    f"`{fmt(point.t_out_s_k)} K`",
                    f"`{fmt(point.t_out_k)} K`",
                    f"`{point.specific_work_mj_per_kg:.3f} MJ/kg`",
                    f"`{fmt(point.per_train_gross_mwe)} MWe`",
                    f"`{fmt(point.exhaust_volumetric_flow_per_train_m3_s)} m3/s`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Active first-pass exhaust range for the current `1500-1700 K` turbine inlet band:",
            "",
            "```text",
            f"Turbine exhaust temperature range: {nominal_points[0].t_out_k:.0f}-{nominal_points[-1].t_out_k:.0f} K",
            "Nominal heat-rejection model inlet from turbine exhaust: about 1250 K",
            "```",
            "",
            "## Efficiency Sensitivity",
            "",
            "Holding `T_in = 1600 K` and pressure ratio `2.0`:",
            "",
            row(["Turbine Efficiency", "Actual Exhaust", "Specific Work", "Gross Power Per Train"]),
            row(["---:", "---:", "---:", "---:"]),
        ]
    )

    for point in efficiency_points:
        lines.append(
            row(
                [
                    f"`{point.eta_t:.2f}`",
                    f"`{fmt(point.t_out_k)} K`",
                    f"`{point.specific_work_mj_per_kg:.3f} MJ/kg`",
                    f"`{fmt(point.per_train_gross_mwe)} MWe`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "## Pressure Ratio Sensitivity",
            "",
            "Holding `T_in = 1600 K` and `eta_t = 0.90`:",
            "",
            row(["Pressure Ratio", "Exhaust Pressure", "Actual Exhaust", "Specific Work", "Gross Power Per Train"]),
            row(["---:", "---:", "---:", "---:", "---:"]),
        ]
    )

    for point in pressure_points:
        lines.append(
            row(
                [
                    f"`{point.pressure_ratio:.1f}`",
                    f"`{point.p_out_pa / 1e6:.2f} MPa`",
                    f"`{fmt(point.t_out_k)} K`",
                    f"`{point.specific_work_mj_per_kg:.3f} MJ/kg`",
                    f"`{fmt(point.per_train_gross_mwe)} MWe`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Interpretation:",
            "",
            "- Exhaust temperature is strongly tied to expansion ratio.",
            "- The old `950-1,100 K` exhaust placeholder would require a substantially larger effective expansion ratio, lower inlet temperature, different efficiency assumption, or a revised cycle definition.",
            "- For the current pressure architecture, `~1250 K` is the sharper nominal turbine exhaust value.",
            "",
            "## Recuperator And Heat Rejection Implication",
            "",
            "The recuperator and heat-rejection model should use the turbine exhaust as the hot-side inlet. With the nominal `1253 K` exhaust, the old heat-rejection placeholder is too cold for the hot-side inlet.",
            "",
            "If the cold side is only heated from the current compressor discharge estimate `446 K` to the current reactor inlet target `900 K`, the hot side would give up about `454 K` of temperature rise in an equal-heat-capacity ideal-gas estimate:",
            "",
            row(["Turbine Inlet", "Turbine Exhaust", "Hot-Side Outlet If Cold Side Reaches `900 K`", "Effective Recuperator Fraction For `900 K` Reactor Inlet"]),
            row(["---:", "---:", "---:", "---:"]),
        ]
    )

    for point in nominal_points:
        lines.append(
            row(
                [
                    f"`{fmt(point.turbine_inlet_k)} K`",
                    f"`{fmt(point.t_out_k)} K`",
                    f"`{fmt(point.recuperator_hot_out_if_reactor_inlet_900_k)} K`",
                    f"`{100.0 * point.effective_recuperator_fraction_for_900_k_reactor_inlet:.0f}%`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "This creates a second cycle-consistency flag: if the recuperator effectiveness remains near `90%`, the cold-side outlet would rise much hotter than the current `900 K` reactor inlet placeholder for the nominal exhaust temperature. The next heat-rejection model should therefore carry both:",
            "",
            "- turbine exhaust hot-side inlet: about `1250 K` nominal;",
            "- recuperator hot-side outlet: about `800 K` nominal if the reactor inlet target remains near `900 K` and equal heat capacity is assumed.",
            "",
            "## Finding",
            "",
            "Use this value for the next heat-rejection and recuperator model pass:",
            "",
            "```text",
            "Nominal turbine exhaust temperature: 1250 K",
            "First-pass turbine exhaust range across 1500-1700 K inlet band: 1175-1331 K",
            "Nominal exhaust volumetric flow per turbine train: 127 m3/s",
            "Nominal gross output per turbine train: 330 MWe",
            "```",
            "",
            "Do not continue using `950-1,100 K` as the active turbine exhaust value for the current `2:1` pressure architecture. Keep it only as older placeholder context until a revised cycle model proves a cooler exhaust state.",
            "",
            "## Required Follow-On Work",
            "",
            "- Update the recuperator and heat-rejection model around `~1250 K` nominal turbine exhaust.",
            "- Reconcile recuperator effectiveness, reactor inlet target, compressor discharge temperature, and turbine exhaust temperature in one cycle model.",
            "- Add pressure losses through turbine inlet ducts, turbine exhaust ducts, recuperator hot side, and bypass paths.",
            "- Replace constant helium properties with reviewed property data when moving beyond conceptual placeholders.",
            "- Decide whether the active pressure ratio remains `2.0` after cycle reconciliation.",
            "",
        ]
    )

    return "\n".join(lines)


def main() -> None:
    output_path = Path(__file__).with_name("brayton-turbine-exhaust-temperature-first-pass.md")
    output_path.write_text(make_report(), encoding="utf-8")
    print(f"wrote {output_path}")


if __name__ == "__main__":
    main()
