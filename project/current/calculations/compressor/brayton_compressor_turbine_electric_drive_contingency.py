"""Generate turbine-driven compressor contingency screening report.

This is a public-safe balance-of-plant architecture screen. It compares a
dedicated turbine-generator compressor power island and direct turbine-driven
compressors against the current commercial-electric compressor baseline. It
does not define reactor internals, regulated operating procedures,
safety-class systems, build-ready turbomachinery, or vendor electrical designs.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


TOTAL_LOOP_FLOW_KG_S = 550.0
LOW_PRESSURE_MPA = 3.75
HIGH_PRESSURE_MPA = 7.50
COMPRESSOR_INLET_K = 325.0
COMPRESSOR_DISCHARGE_K = 446.0
TURBINE_INLET_K = 1600.0
TURBINE_EXHAUST_K = 1253.0

BASELINE_COMPRESSOR_SHAFT_MWE = 347.0
OPTION_B_RUNNING_TRAINS = 6
OPTION_B_STANDBY_TRAINS = 2
OPTION_B_RPM = 6500
OPTION_B_PER_TRAIN_MWE = 57.8
OPTION_B_MVA = 62.1
OPTION_B_DRIVE_LOSS_MWTH = 1.18
OPTION_B_MOTOR_FREQUENCY_HZ = 108.3

COMPACT_REFERENCE_RPM = 10900
COMPACT_REFERENCE_STAGES = 10
COMPACT_REFERENCE_TIP_DIAMETER_M = 0.70
COMPACT_REFERENCE_PER_TRAIN_MWE_4_RUNNING = 86.7
COMPACT_REFERENCE_TORQUE_KN_M_4_RUNNING = 75.9
COMPACT_PUBLIC_RUNNING_TRAINS = 18
COMPACT_PUBLIC_STANDBY_TRAINS = 2
COMPACT_PUBLIC_PER_TRAIN_MWE = 19.3

GENERATOR_EFFICIENCY = 0.985
DIRECT_MECHANICAL_EFFICIENCY = 0.970
COMPRESSOR_ISLAND_MARGIN_FRACTION = 0.0
TURBINE_GROSS_MWE_PER_TRAIN = 330.0
TURBINE_FLOW_PER_TRAIN_KG_S = 183.0
TURBINE_SPECIFIC_GROSS_MJ_KG = TURBINE_GROSS_MWE_PER_TRAIN / TURBINE_FLOW_PER_TRAIN_KG_S


@dataclass(frozen=True)
class TurbineElectricVariant:
    name: str
    running_compressors: int
    standby_compressors: int
    compressor_rpm: int
    compressor_power_mwe: float
    islands: int
    public_motor_note: str
    control_note: str

    @property
    def total_installed_compressors(self) -> int:
        return self.running_compressors + self.standby_compressors

    @property
    def bus_load_mwe(self) -> float:
        return self.compressor_power_mwe + total_drive_losses_mw(self.running_compressors)

    @property
    def bus_load_with_margin_mwe(self) -> float:
        return self.bus_load_mwe * (1.0 + COMPRESSOR_ISLAND_MARGIN_FRACTION)

    @property
    def turbine_shaft_mwe(self) -> float:
        return self.bus_load_with_margin_mwe / GENERATOR_EFFICIENCY

    @property
    def hot_flow_equivalent_kg_s(self) -> float:
        return self.turbine_shaft_mwe / TURBINE_SPECIFIC_GROSS_MJ_KG

    @property
    def bus_load_per_island_mwe(self) -> float:
        return self.bus_load_with_margin_mwe / self.islands

    @property
    def turbine_shaft_per_island_mwe(self) -> float:
        return self.turbine_shaft_mwe / self.islands

    @property
    def hot_flow_per_island_kg_s(self) -> float:
        return self.hot_flow_equivalent_kg_s / self.islands


@dataclass(frozen=True)
class StartupFlowCase:
    flow_fraction: float

    @property
    def flow_kg_s(self) -> float:
        return TOTAL_LOOP_FLOW_KG_S * self.flow_fraction

    @property
    def full_pressure_ratio_power_mwe(self) -> float:
        return BASELINE_COMPRESSOR_SHAFT_MWE * self.flow_fraction

    @property
    def per_two_compressor_power_mwe(self) -> float:
        return self.full_pressure_ratio_power_mwe / 2.0


@dataclass(frozen=True)
class DirectDriveVariant:
    name: str
    running_compressors: int
    standby_compressors: int
    compressor_rpm: int
    compressor_tip_diameter_m: float
    stage_count: int
    flow_coefficient: float
    total_compressor_power_mwe: float
    reason_to_screen: str
    control_note: str

    @property
    def per_train_power_mwe(self) -> float:
        return self.total_compressor_power_mwe / self.running_compressors

    @property
    def turbine_shaft_per_train_mwe(self) -> float:
        return self.per_train_power_mwe / DIRECT_MECHANICAL_EFFICIENCY

    @property
    def turbine_shaft_total_mwe(self) -> float:
        return self.turbine_shaft_per_train_mwe * self.running_compressors

    @property
    def hot_flow_per_train_kg_s(self) -> float:
        return self.turbine_shaft_per_train_mwe / TURBINE_SPECIFIC_GROSS_MJ_KG

    @property
    def hot_flow_total_kg_s(self) -> float:
        return self.hot_flow_per_train_kg_s * self.running_compressors

    @property
    def per_train_torque_kn_m(self) -> float:
        rpm_scale = COMPACT_REFERENCE_RPM / self.compressor_rpm
        power_scale = self.per_train_power_mwe / COMPACT_REFERENCE_PER_TRAIN_MWE_4_RUNNING
        return COMPACT_REFERENCE_TORQUE_KN_M_4_RUNNING * rpm_scale * power_scale


def total_drive_losses_mw(running_compressors: int) -> float:
    """Use the current Option B drive-loss placeholder as a first screen."""
    return OPTION_B_DRIVE_LOSS_MWTH * running_compressors


def row(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def fmt(value: float, digits: int = 0) -> str:
    return f"{value:.{digits}f}"


def architecture_score_rows() -> list[list[str]]:
    return [
        [
            "Current Option B electric baseline",
            "`2`",
            "`3`",
            "`2`",
            "`1`",
            "`3`",
            "`3`",
            "`14`",
            "Remain selected; still needs vendor drive and revised mean-line work.",
        ],
        [
            "Turbine-electric common bus, Option B compressors",
            "`2`",
            "`3`",
            "`3`",
            "`5`",
            "`4`",
            "`5`",
            "`22`",
            "Does not reduce compressor work and adds common turbine-generator trip coupling.",
        ],
        [
            "Turbine-electric modular islands, Option B compressors",
            "`2`",
            "`3`",
            "`4`",
            "`4`",
            "`4`",
            "`5`",
            "`22`",
            "Fault containment improves, but hot-side turbine-generator count and validation grow.",
        ],
        [
            "Turbine-electric high-speed compact compressor fleet",
            "`5`",
            "`5`",
            "`5`",
            "`4`",
            "`4`",
            "`5`",
            "`28`",
            "Only needed if high-speed compression remains electric-motor driven.",
        ],
        [
            "Direct turbine-compressor, compact high-RPM modules",
            "`1`",
            "`1`",
            "`2`",
            "`4`",
            "`4`",
            "`5`",
            "`17`",
            "Explored and rejected for current path; compressor benefit does not offset shaft-coupling, trip, startup, and bypass burden.",
        ],
        [
            "Startup / decay-flow compressors as limited add-on",
            "`2`",
            "`2`",
            "`2`",
            "`1`",
            "`2`",
            "`3`",
            "`12`",
            "Promising as a follow-on placeholder if powered independently of the hot turbine island.",
        ],
    ]


def render_report() -> str:
    option_b_common = TurbineElectricVariant(
        name="Common compressor turbine-generator bus with Option B compressors",
        running_compressors=OPTION_B_RUNNING_TRAINS,
        standby_compressors=OPTION_B_STANDBY_TRAINS,
        compressor_rpm=OPTION_B_RPM,
        compressor_power_mwe=BASELINE_COMPRESSOR_SHAFT_MWE,
        islands=1,
        public_motor_note="Keeps the current `57.8 MWe`, `6,500 RPM`, `108.3 Hz` public high-power motor corridor.",
        control_note="One island trip can remove the whole high-speed compressor fleet unless bus segmentation and backup transfer are added.",
    )
    option_b_three_islands = TurbineElectricVariant(
        name="Three compressor turbine-generator islands with Option B compressors",
        running_compressors=OPTION_B_RUNNING_TRAINS,
        standby_compressors=OPTION_B_STANDBY_TRAINS,
        compressor_rpm=OPTION_B_RPM,
        compressor_power_mwe=BASELINE_COMPRESSOR_SHAFT_MWE,
        islands=3,
        public_motor_note="Same motor corridor as Option B; the change is electrical grouping, not compressor physics.",
        control_note="Trips are smaller per island, but three hot turbine-generator packages, inlet valves, bypasses, and protections are required.",
    )
    compact_common = TurbineElectricVariant(
        name="Common compressor turbine-generator bus with compact high-speed compressor fleet",
        running_compressors=COMPACT_PUBLIC_RUNNING_TRAINS,
        standby_compressors=COMPACT_PUBLIC_STANDBY_TRAINS,
        compressor_rpm=COMPACT_REFERENCE_RPM,
        compressor_power_mwe=BASELINE_COMPRESSOR_SHAFT_MWE,
        islands=1,
        public_motor_note="Moves each `10,900 RPM` compressor near `19.3 MWe`, the first non-severe public high-speed motor region.",
        control_note="Plant complexity rises to about 20 installed compressor trains plus the dedicated turbine-generator island.",
    )
    variants = [option_b_common, option_b_three_islands, compact_common]
    direct_drive_variants = [
        DirectDriveVariant(
            name="Four compact direct turbine-compressor modules",
            running_compressors=4,
            standby_compressors=2,
            compressor_rpm=COMPACT_REFERENCE_RPM,
            compressor_tip_diameter_m=COMPACT_REFERENCE_TIP_DIAMETER_M,
            stage_count=COMPACT_REFERENCE_STAGES,
            flow_coefficient=0.28,
            total_compressor_power_mwe=BASELINE_COMPRESSOR_SHAFT_MWE,
            reason_to_screen="Restores the compact `0.70 m`, `10` stage, high-flow-coefficient compressor reference because the commercial high-speed motor limit is removed.",
            control_note="Largest per-module turbine-compressor string; severe shaft dynamics, overspeed, bypass, and startup clutch or helper-drive questions.",
        ),
        DirectDriveVariant(
            name="Six compact direct turbine-compressor modules",
            running_compressors=6,
            standby_compressors=2,
            compressor_rpm=COMPACT_REFERENCE_RPM,
            compressor_tip_diameter_m=COMPACT_REFERENCE_TIP_DIAMETER_M,
            stage_count=COMPACT_REFERENCE_STAGES,
            flow_coefficient=0.19,
            total_compressor_power_mwe=BASELINE_COMPRESSOR_SHAFT_MWE,
            reason_to_screen="Keeps the high-RPM compact compressor while reducing each turbine-compressor module from about `87 MWe` to about `58 MWe`.",
            control_note="More modules and valves than the four-running case, but smaller shafts and less trip severity per module.",
        ),
    ]
    startup_cases = [StartupFlowCase(fraction) for fraction in (0.05, 0.10, 0.15)]

    baseline_bus_load = BASELINE_COMPRESSOR_SHAFT_MWE + total_drive_losses_mw(OPTION_B_RUNNING_TRAINS)
    baseline_turbine_shaft_equivalent = baseline_bus_load / GENERATOR_EFFICIENCY
    baseline_hot_flow_equivalent = baseline_turbine_shaft_equivalent / TURBINE_SPECIFIC_GROSS_MJ_KG

    lines: list[str] = [
        "# Brayton Compressor Turbine-Driven Contingency",
        "",
        "Serial: `TF-CALC-000024`",
        "Status: rejected",
        "Source artifacts: `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-SPEC-000006`, `TF-SPEC-000007`, `TF-SPEC-000008`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000005`, `TF-CALC-000010`, `TF-CALC-000012`, `TF-CALC-000013`, `TF-CALC-000015`, `TF-CALC-000019`, `TF-CALC-000022`",
        "",
        "## Table Of Contents",
        "",
        "- [Purpose](#purpose)",
        "- [Boundary](#boundary)",
        "- [Concept](#concept)",
        "- [Baseline](#baseline)",
        "- [Energy-Balance Screen](#energy-balance-screen)",
        "- [Turbine-Electric Variants](#turbine-electric-variants)",
        "- [Direct Turbine-Compressor Variants](#direct-turbine-compressor-variants)",
        "- [Startup And Shutdown Compressor Role](#startup-and-shutdown-compressor-role)",
        "- [Failure Modes](#failure-modes)",
        "- [Pain Score](#pain-score)",
        "- [Finding](#finding)",
        "- [Required Follow-On Work](#required-follow-on-work)",
        "",
        "## Purpose",
        "",
        "This report screens turbine-driven compressor contingency architectures for the closed helium Brayton loop.",
        "",
        "The first proposed architecture uses a dedicated turbine-generator to feed an electrical compressor power bus. The second directly couples a small turbine to each high-speed compressor train. Small startup compressors establish initial helium circulation and remain available as shutdown or decay-flow support placeholders.",
        "",
        "The key correction is that high RPM is good for this compressor family. The lower-speed Option B baseline was selected because commercial high-power electric drives and motors were the gating constraint. If a turbine supplies the compressor work, that electrical constraint changes, so the old compact high-RPM compressor deserved this screen before the concept was rejected.",
        "",
        "## Boundary",
        "",
        "This is a public-safe balance-of-plant architecture screen. It uses only loop-level mass flow, pressure, temperature, compressor power, turbine-generator output, direct shaft-power placeholders, and qualitative control-risk scores.",
        "",
        "It does not define reactor internals, fuel details, neutronics, burnup, criticality, control rod behavior, regulated operating procedures, safety-class decay-heat-removal design, controlled vendor data, build-ready turbine geometry, build-ready compressor geometry, or electrical protection drawings.",
        "",
        "Startup and shutdown language in this report is a component-interface placeholder only. It does not approve a nuclear safety function, scram procedure, decay-heat curve, emergency operating procedure, or licensing basis.",
        "",
        "## Concept",
        "",
        "Turbine-electric concept:",
        "",
        "```text",
        "Hot helium manifold",
        "-> dedicated compressor turbine-generator",
        "-> compressor electrical bus",
        "-> high-speed electric compressor drives",
        "-> helium compressor discharge manifold",
        "```",
        "",
        "Direct turbine-compressor concept:",
        "",
        "```text",
        "Hot helium manifold",
        "-> small compressor-drive turbine",
        "-> direct high-speed shaft",
        "-> compact high-RPM compressor",
        "-> helium compressor discharge manifold",
        "```",
        "",
        "Startup and shutdown support concept:",
        "",
        "```text",
        "Auxiliary or backup electrical source",
        "-> startup / decay-flow compressor package",
        "-> minimum helium circulation path",
        "```",
        "",
        "The startup compressor package must be evaluated as independent of both turbine-driven concepts. After a shutdown or turbine trip, neither the dedicated turbine-generator nor a direct compressor-drive turbine should be assumed available as the power source for flow-support compressors.",
        "",
        "## Baseline",
        "",
        row(["Quantity", "Current First-Pass Value"]),
        row(["---", "---:"]),
        row(["Working fluid", "`helium`"]),
        row(["Total loop mass flow", f"`{TOTAL_LOOP_FLOW_KG_S:.0f} kg/s`"]),
        row(["Low-side pressure", f"`{LOW_PRESSURE_MPA:.2f} MPa`"]),
        row(["High-side pressure", f"`{HIGH_PRESSURE_MPA:.2f} MPa`"]),
        row(["Compressor inlet temperature", f"`{COMPRESSOR_INLET_K:.0f} K`"]),
        row(["Compressor discharge estimate", f"`{COMPRESSOR_DISCHARGE_K:.0f} K`"]),
        row(["Turbine inlet basis", f"`{TURBINE_INLET_K:.0f} K`"]),
        row(["Turbine exhaust basis", f"`{TURBINE_EXHAUST_K:.0f} K`"]),
        row(["Current compressor architecture", f"`{OPTION_B_RUNNING_TRAINS} running + {OPTION_B_STANDBY_TRAINS} standby`"]),
        row(["Current selected compressor speed", f"`{OPTION_B_RPM:,} RPM`"]),
        row(["Current per-running-compressor power", f"`{OPTION_B_PER_TRAIN_MWE:.1f} MWe`"]),
        row(["Current total compressor shaft / electric work basis", f"`{BASELINE_COMPRESSOR_SHAFT_MWE:.0f} MWe`"]),
        row(["Current per-train apparent power basis", f"`{OPTION_B_MVA:.1f} MVA`"]),
        row(["Current per-train drive loss placeholder", f"`{OPTION_B_DRIVE_LOSS_MWTH:.2f} MWth`"]),
        row(["Current 2-pole output frequency", f"`{OPTION_B_MOTOR_FREQUENCY_HZ:.1f} Hz`"]),
        "",
        "The active commercial-electric compressor baseline remains the lower-speed Option B corridor. The `10,900 RPM` compact compressor remains a mechanically attractive reference case, but turbine-driven compressor drive is rejected for the current path.",
        "",
        "## Energy-Balance Screen",
        "",
        "A turbine-driven compressor architecture does not remove the compressor work. It changes where the work is generated and which constraint dominates.",
        "",
        row(["Energy Item", "Screened Value"]),
        row(["---", "---:"]),
        row(["Baseline compressor work", f"`{BASELINE_COMPRESSOR_SHAFT_MWE:.0f} MWe`"]),
        row(["Option B drive losses for six running trains", f"`{total_drive_losses_mw(OPTION_B_RUNNING_TRAINS):.1f} MWth`"]),
        row(["Compressor-bus electrical load before margin", f"`{baseline_bus_load:.1f} MWe`"]),
        row(["Generator efficiency placeholder", f"`{GENERATOR_EFFICIENCY:.3f}`"]),
        row(["Dedicated turbine shaft power required", f"`{baseline_turbine_shaft_equivalent:.0f} MWe`"]),
        row(["Direct-drive turbine shaft power with mechanical loss placeholder", f"`{BASELINE_COMPRESSOR_SHAFT_MWE / DIRECT_MECHANICAL_EFFICIENCY:.0f} MWe`"]),
        row(["Gross turbine work per kg/s from current turbine basis", f"`{TURBINE_SPECIFIC_GROSS_MJ_KG:.2f} MJ/kg`"]),
        row(["Hot-flow equivalent at current turbine work basis", f"`{baseline_hot_flow_equivalent:.0f} kg/s`"]),
        row(["Share of total loop flow represented by compressor island", f"`{baseline_hot_flow_equivalent / TOTAL_LOOP_FLOW_KG_S * 100.0:.0f}%`"]),
        "",
        "Interpretation:",
        "",
        "- The compressor power duty remains plant-scale, roughly comparable to one current main turbine-generator train.",
        "- The turbine-electric path mostly reallocates gross turbine output into local compressor power and still has electric motors, drives, and a compressor bus.",
        "- The direct-drive path removes the commercial high-speed motor as the gating item, so high RPM again becomes attractive for compressor diameter, stage count, and flow coefficient.",
        "- Direct drive buys the compressor benefit by creating a new turbine-compressor shaft string with overspeed, surge, trip, starting, seal, and bypass questions.",
        "",
        "## Turbine-Electric Variants",
        "",
        row(
            [
                "Variant",
                "Running + Standby Compressors",
                "RPM",
                "Compressor Bus Load",
                "Islands",
                "Load Per Island",
                "Turbine Shaft Per Island",
                "Hot Flow Per Island",
            ]
        ),
        row(["---", "---:", "---:", "---:", "---:", "---:", "---:", "---:"]),
    ]

    for variant in variants:
        lines.append(
            row(
                [
                    variant.name,
                    f"`{variant.running_compressors} + {variant.standby_compressors}`",
                    f"`{variant.compressor_rpm:,}`",
                    f"`{variant.bus_load_with_margin_mwe:.0f} MWe`",
                    f"`{variant.islands}`",
                    f"`{variant.bus_load_per_island_mwe:.0f} MWe`",
                    f"`{variant.turbine_shaft_per_island_mwe:.0f} MWe`",
                    f"`{variant.hot_flow_per_island_kg_s:.0f} kg/s`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Variant notes:",
            "",
        ]
    )

    for variant in variants:
        lines.extend(
            [
                f"- {variant.name}: {variant.public_motor_note} {variant.control_note}",
            ]
        )

    lines.extend(
        [
            "",
            "A dedicated turbine-electric island does not by itself make a high-power, high-RPM electric motor easier. If the compact `10,900 RPM` compressor remains electrically driven, the public-motor screen still points toward many lower-power compressor trains unless a vendor confirms a higher-power high-speed motor package.",
            "",
            "## Direct Turbine-Compressor Variants",
            "",
            "Direct drive is the architecture that actually changes the high-RPM compressor decision. It removes the large high-frequency motor and drive from the compressor shaft, so the compact `10,900 RPM`, `0.70 m`, `10` stage reference case can be screened on turbomachinery and control grounds instead of commercial motor availability.",
            "",
            row(
                [
                    "Variant",
                    "Running + Standby Compressors",
                    "RPM",
                    "Tip Diameter",
                    "Stages",
                    "Flow Coeff.",
                    "Power Per String",
                    "Torque Per String",
                    "Hot Flow Per String",
                ]
            ),
            row(["---", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---:"]),
        ]
    )

    for variant in direct_drive_variants:
        lines.append(
            row(
                [
                    variant.name,
                    f"`{variant.running_compressors} + {variant.standby_compressors}`",
                    f"`{variant.compressor_rpm:,}`",
                    f"`{variant.compressor_tip_diameter_m:.2f} m`",
                    f"`{variant.stage_count}`",
                    f"`{variant.flow_coefficient:.2f}`",
                    f"`{variant.turbine_shaft_per_train_mwe:.1f} MWe`",
                    f"`{variant.per_train_torque_kn_m:.1f} kN-m`",
                    f"`{variant.hot_flow_per_train_kg_s:.1f} kg/s`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Direct-drive notes:",
            "",
        ]
    )

    for variant in direct_drive_variants:
        lines.append(f"- {variant.name}: {variant.reason_to_screen} {variant.control_note}")

    lines.extend(
        [
            "",
            "Direct drive is explored and rejected for the current path. It fixes the commercial high-speed motor constraint, but it replaces that constraint with turbine-compressor map matching, rotor dynamics, starting method, bypass duty, trip transient, overspeed, anti-surge, and shaft-seal boundary risks that are too large for the current baseline.",
            "",
            "## Startup And Shutdown Compressor Role",
            "",
            "The most immediately separable part of the proposal is the limited startup / shutdown compressor package. That package should be carried as a separate low-flow interface, not as proof that a full turbine-driven compressor architecture is preferred.",
            "",
            "The table below uses the current full-pressure-ratio compressor work as a conservative scaling placeholder. Real startup and shutdown flow may use different pressure ratio, bypass, inventory, and heat-rejection states; those are not approved in this pass.",
            "",
            row(["Minimum Flow Placeholder", "Helium Flow", "Power At Full PR Work Scaling", "If Split Across Two Compressors"]),
            row(["---:", "---:", "---:", "---:"]),
        ]
    )

    for case in startup_cases:
        lines.append(
            row(
                [
                    f"`{case.flow_fraction * 100.0:.0f}%`",
                    f"`{case.flow_kg_s:.1f} kg/s`",
                    f"`{case.full_pressure_ratio_power_mwe:.1f} MWe`",
                    f"`{case.per_two_compressor_power_mwe:.1f} MWe each`",
                ]
            )
        )

    lines.extend(
        [
            "",
            "Startup / shutdown design rules for later work:",
            "",
            "- Power the startup / decay-flow compressors from auxiliary, backup, or independently qualified electrical sources, not from the dedicated compressor turbine-generator that may be unavailable after a trip.",
            "- Treat the package as minimum-flow support until a shutdown thermal model defines a reviewed flow target.",
            "- Keep anti-surge and bypass paths available during startup, transfer to main compressors, trip, and controlled rundown.",
            "- Do not encode scram setpoints, reactor internal response, decay-heat curves, or emergency operating procedures in public artifacts.",
            "",
            "## Failure Modes",
            "",
            row(["Failure Or Transition", "Required Public-Safe Placeholder Behavior", "Architecture Implication"]),
            row(["---", "---", "---"]),
            row(["Startup before hot turbine permissive", "Startup compressors establish generic minimum loop flow.", "Main high-speed compressors cannot depend on the compressor turbine before sufficient thermal source conditions exist."]),
            row(["Transfer to high-speed compressor bus", "Ramp high-speed compressors along protected map path while startup compressors unload or remain in hot standby.", "Needs compressor map, anti-surge, and bus synchronization placeholder."]),
            row(["Compressor turbine trip", "Open turbine bypass / unload compressor bus / transfer to auxiliary flow support where available.", "Common-bus island is a large single disturbance."]),
            row(["Generator load rejection", "Protect compressor bus, turbine overspeed, and high-speed compressor drives.", "Requires generator protection and turbine bypass model before selection."]),
            row(["Direct turbine-compressor trip", "Close or bypass turbine drive flow and protect compressor from surge during torque loss.", "Requires matched turbine-compressor coastdown and anti-surge model."]),
            row(["Direct turbine-compressor overspeed", "Trip turbine drive flow and open bypass through a reviewed overspeed placeholder.", "Overspeed risk moves from motor-drive protection into hot turbine shaft protection."]),
            row(["Direct turbine-compressor startup", "Use startup compressors and a reviewed helper-drive, clutch, or bypass sequence placeholder.", "A direct shaft cannot self-start full-loop flow without a separate start path."]),
            row(["Compressor bus fault", "Segment, isolate, or trip affected compressor groups.", "Modular islands improve containment but multiply equipment."]),
            row(["Reactor shutdown signal interface", "Do not assume hot-side turbine power remains available.", "Startup / decay-flow compressor source must be independent."]),
            row(["Startup compressor failure", "Carry redundant train and degraded-flow state placeholders.", "Needs a later minimum-flow and heat-rejection requirement."]),
            "",
            "## Pain Score",
            "",
            "Pain scores are qualitative first-pass values from `1` low pain to `5` severe pain. They are not a validated optimizer.",
            "",
            row(
                [
                    "Architecture",
                    "Electrical Drive",
                    "Compressor Aero",
                    "Train Count",
                    "Turbine Coupling",
                    "Startup / Shutdown",
                    "Validation Scope",
                    "Total",
                    "Decision Note",
                ]
            ),
            row(["---", "---:", "---:", "---:", "---:", "---:", "---:", "---:", "---"]),
        ]
    )

    for values in architecture_score_rows():
        lines.append(row(values))

    lines.extend(
        [
            "",
            "## Finding",
            "",
            "Mark the turbine-driven compressor concept as explored and rejected for the current path.",
            "",
            "Reasons:",
            "",
            "- The full compressor work remains about `347 MWe`; with current drive-loss placeholders, a dedicated compressor bus still needs about `354 MWe` before margin.",
            "- A dedicated compressor turbine-generator screens near `360 MWe` of turbine shaft power, roughly `200 kg/s` of hot-flow work equivalent under the current turbine basis.",
            "- The turbine-electric island does not solve the public high-speed motor limit by itself. If the compressor shaft remains electric, the `10,900 RPM` compact compressor still needs many low-power trains or a vendor-confirmed high-speed/high-power motor.",
            "- The architecture adds a new large hot-side turbine-generator trip, overspeed, bypass, generator protection, and compressor-bus fault surface.",
            "- Startup and shutdown flow support is useful, but it should be independent of the hot-side compressor turbine because that turbine may not be available after shutdown or trip.",
            "",
            "Direct turbine-compressor drive was the only turbine-driven variant that materially changed the high-RPM compressor conclusion, but it is also rejected for the current path:",
            "",
            "- High RPM remains preferred for compact axial compressor geometry when the commercial high-speed motor limit is removed.",
            "- The compact `10,900 RPM`, `0.70 m`, `10` stage compressor remains a useful mechanical reference, but not an active turbine-driven contingency.",
            "- A `6 running + 2 standby` direct-drive compact module set reduces each turbine-compressor string to about `60 MWe` shaft class, but still adds too much shaft-coupling, hot-turbine trip, startup, bypass, overspeed, and anti-surge burden.",
            "- Direct drive should not replace or compete with the baseline unless a future study provides a new reason that overcomes those integration risks.",
            "",
            "Recommended disposition:",
            "",
            "```text",
            "Keep the current Option B commercial-electric compressor baseline selected.",
            "Mark turbine-electric compressor drive as explored and rejected.",
            "Mark direct turbine-compressor drive as explored and rejected for the current path.",
            "Advance the startup / decay-flow compressor package as a separate follow-on placeholder.",
            "Do not run additional turbine-driven compressor follow-on work unless a new cycle or controls reason is identified.",
            "```",
            "",
            "## Required Follow-On Work",
            "",
            "- Continue vendor feasibility review for the current `57.8 MWe`, `6,500 RPM`, `108.3 Hz` compressor drive package.",
            "- Do not add direct-drive turbine-compressor follow-on calculations unless a new cycle or controls reason justifies reopening the rejected concept.",
            "- If the concept is ever reopened, model turbine-compressor shaft matching, rotor dynamics, startup helper-drive or clutch concept, turbine bypass duty, compressor anti-surge response, and trip/coastdown behavior before changing the baseline.",
            "- Add a startup / shutdown minimum-flow compressor placeholder after the Brayton loop control model defines public-safe flow states.",
            "- If turbine-electric drive is revisited, model turbine bypass duty, generator load rejection, bus segmentation, compressor anti-surge response, and transfer to auxiliary flow support.",
            "- Do not update the active Brayton loop baseline until a turbine-driven option has a reviewed cycle model and trip-transient placeholder.",
            "- Replace constant-property and qualitative screens with reviewed engineering models before any design approval claim.",
            "",
        ]
    )
    return "\n".join(lines)


def main() -> None:
    output_path = Path(__file__).with_name("brayton-compressor-turbine-electric-drive-contingency.md")
    output_path.write_text(render_report(), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
