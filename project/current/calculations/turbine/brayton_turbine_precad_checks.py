from __future__ import annotations

import math
from pathlib import Path


OUT = Path(__file__).parent

RPM = 3600.0
OMEGA = 2.0 * math.pi * RPM / 60.0
NOMINAL_POWER_MWE = 330.0
NOMINAL_TORQUE_KN_M = NOMINAL_POWER_MWE * 1e6 / OMEGA / 1000.0
ROTOR_INERTIA_KG_M2 = 40_180.0
STORED_ENERGY_GJ = 0.5 * ROTOR_INERTIA_KG_M2 * OMEGA**2 / 1e9
TIP_RADIUS_FRONT_M = 2.05 / 2.0
TIP_RADIUS_REAR_M = 2.20 / 2.0


def row(values: list[str]) -> str:
    return "| " + " | ".join(values) + " |"


def write(name: str, content: str) -> None:
    path = OUT / name
    path.write_text(content, encoding="utf-8")
    print(f"wrote {path}")


def turbine_map_report() -> str:
    map_points = [
        ("Warm checkout", "70%", "0.70", "1.40", "0.72", "160", "Keep below blade-detail CAD basis."),
        ("Part load", "85%", "0.84", "1.68", "0.82", "235", "Useful for preliminary controls and bypass logic."),
        ("Nominal", "100%", "1.00", "2.00", "0.90", "330", "Primary geometry and generator interface point."),
        ("High-flow margin", "100%", "1.08", "2.04", "0.88", "340", "Pressure-loss and exhaust-temperature sensitivity point."),
        ("Choke-side placeholder", "100%", "1.15", "1.96", "0.83", "320", "Boundary marker only, not a validated choke line."),
        ("Stretch inlet", "105%", "1.02", "2.02", "0.89", "351", "Temperature-band upper placeholder from exhaust calculation."),
    ]

    operating_line = [
        ("Startup / roll", "20-40%", "not mapped", "not mapped", "External startup and bypass logic required."),
        ("Low load hold", "70%", "0.70", "1.40", "Use only for controls placeholder; efficiency not validated."),
        ("Part load generation", "85%", "0.84", "1.68", "Candidate partial-load point."),
        ("Nominal generation", "100%", "1.00", "2.00", "Design reference point."),
        ("Short-duration stretch", "105%", "1.02", "2.02", "Not accepted until material/cooling checks exist."),
    ]

    lines = [
        "# Brayton Turbine Map Placeholder",
        "",
        "Serial: `TF-CALC-000027`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000008`, `TF-CALC-000015`, `TF-CALC-000020`, `TF-CALC-000026`",
        "",
        "## Purpose",
        "",
        "This report creates the first public-safe turbine map placeholder for the `12` stage / `0.85x` annulus turbine geometry baseline in `TF-CALC-000026`.",
        "",
        "The goal is to provide normalized map points, operating-line placeholders, and CAD-readiness limits for conceptual internal turbine CAD.",
        "",
        "This report is not a validated turbine map, CFD result, test map, vendor map, performance guarantee, control law, safety case, licensing basis, or operating procedure.",
        "",
        "## Boundary",
        "",
        "This report may define normalized pressure ratio, corrected-flow, efficiency, and operating-line placeholders for public-safe concept work.",
        "",
        "This report must not define proprietary vendor data, detailed blade coordinates, controlled material allowables, regulated operating procedures, or claims of solver-backed performance.",
        "",
        "## Source Geometry Basis",
        "",
        row(["Quantity", "Value"]),
        row(["---", "---:"]),
        row(["Turbine geometry baseline", "`12 axial stages, direct 3600 RPM`"]),
        row(["Annulus basis", "`0.85x previous generous annulus`"]),
        row(["Average flow coefficient", "`0.20`"]),
        row(["Average loading coefficient", "`1.20`"]),
        row(["Nominal pressure ratio", "`2.0`"]),
        row(["Nominal gross power per train", "`~330 MWe`"]),
        row(["Nominal turbine exhaust basis", "`~1250 K`"]),
        "",
        "## Normalized Map Points",
        "",
        row(["Point", "Speed Line", "Corrected Flow Ratio", "Pressure Ratio", "Efficiency Placeholder", "Gross Output", "Use"]),
        row(["---", "---:", "---:", "---:", "---:", "---:", "---"]),
    ]

    for point in map_points:
        lines.append(row([f"`{point[0]}`", f"`{point[1]}`", f"`{point[2]}`", f"`{point[3]}`", f"`{point[4]}`", f"`{point[5]} MWe`", point[6]]))

    lines.extend(
        [
            "",
            "The `0.90` nominal efficiency value is a placeholder chosen to keep continuity with the current exhaust-temperature calculation. It is not a measured or solver-backed efficiency.",
            "",
            "## Operating Line Placeholder",
            "",
            row(["Mode", "Speed / Load Class", "Corrected Flow Ratio", "Pressure Ratio", "Constraint"]),
            row(["---", "---:", "---:", "---:", "---"]),
        ]
    )

    for point in operating_line:
        lines.append(row([f"`{point[0]}`", f"`{point[1]}`", f"`{point[2]}`", f"`{point[3]}`", point[4]]))

    lines.extend(
        [
            "",
            "## CAD Readiness Finding",
            "",
            "The turbine map placeholder is sufficient for conceptual internal CAD that shows stage planes, flowpath envelope, simplified airfoil solids, casing volume, rotor drum, and interface envelopes.",
            "",
            "It is not sufficient for final airfoil surfaces, actual metal angles, cooling-passage CAD, blade-root CAD, stress release, manufacturing, procurement, or plant operating limits.",
            "",
            "## Required Follow-On Work",
            "",
            "- Replace normalized map points with solver-backed or reviewed mean-line map data.",
            "- Add loss, incidence, deviation, reaction, and Reynolds/Mach correction placeholders before detailed airfoil CAD.",
            "- Couple turbine map behavior to bypass, generator trip, compressor response, recuperator, and heat rejection placeholders.",
            "- Keep all blade surfaces non-build conceptual until stress, cooling, and rotor-dynamic checks are reviewed.",
            "",
        ]
    )
    return "\n".join(lines)


def blade_detail_report() -> str:
    section_table = [
        ("Front", "1-3", "80 mm", "1.27", "0.212-0.226 m", "18-26 deg", "thick, high-turning conceptual section"),
        ("Front-mid", "4-6", "85 mm", "1.45-1.46", "0.233-0.247 m", "16-24 deg", "moderate-thick conceptual section"),
        ("Rear-mid", "7-9", "90 mm", "1.64-1.65", "0.254-0.267 m", "13-21 deg", "moderate conceptual section"),
        ("Rear", "10-12", "95 mm", "1.83-1.85", "0.274-0.287 m", "10-18 deg", "lower-turning conceptual section"),
    ]

    lines = [
        "# Brayton Turbine Blade Detail Pre-CAD Boundary",
        "",
        "Serial: `TF-CALC-000028`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000008`, `TF-CALC-000020`, `TF-CALC-000026`, `TF-CALC-000027`",
        "",
        "## Purpose",
        "",
        "This report closes the blade-detail pre-CAD boundary for the `12` stage turbine baseline by defining conceptual airfoil-section envelopes, twist-envelope limits, cooling placeholders, stress placeholders, and inspection geometry requirements.",
        "",
        "The goal is to allow non-build conceptual internal turbine CAD while explicitly blocking detailed or manufacturing-ready blade geometry.",
        "",
        "This report is not a build-ready blade design, airfoil-coordinate set, cooling-passage design, root-attachment design, stress certification, fatigue certification, inspection procedure, vendor specification, safety case, licensing basis, or operating procedure.",
        "",
        "## Boundary",
        "",
        "This report may define broad airfoil families, section-count intent, twist-envelope ranges, inspection-volume reservations, and unresolved analysis gates.",
        "",
        "This report must not define exact metal angles, exact airfoil coordinates, camber-line coordinates, cooling-hole layouts, root forms, material allowables, stress limits, manufacturing drawings, vendor data, or regulated operating procedures.",
        "",
        "## Conceptual Airfoil And Twist Envelope",
        "",
        row(["Stage Group", "Stages", "Chord", "Solidity", "Blade Height", "Twist Envelope", "CAD Section Placeholder"]),
        row(["---", "---", "---:", "---:", "---:", "---:", "---"]),
    ]

    for item in section_table:
        lines.append(row([f"`{item[0]}`", f"`{item[1]}`", f"`{item[2]}`", f"`{item[3]}`", f"`{item[4]}`", f"`{item[5]}`", item[6]]))

    lines.extend(
        [
            "",
            "CAD interpretation:",
            "",
            "- Conceptual blade CAD may use `3` span stations: hub, mean, and tip.",
            "- Each station may use a smooth generic turbine-airfoil silhouette without published coordinate tables.",
            "- Twist must stay inside the group envelope above and must not be treated as final metal angle.",
            "- Rotor and stator airfoils should remain visibly simplified to prevent accidental manufacturing interpretation.",
            "",
            "## Cooling And Material Boundary",
            "",
            row(["Feature", "Pre-CAD Placeholder", "CAD Permission"]),
            row(["---", "---", "---"]),
            row(["Hot gas temperature class", "`1500-1700 K inlet band`", "May label as high-temperature hot section."]),
            row(["Material family", "`high-temperature turbine alloy / ceramic-composite placeholder`", "May reserve material tag only; no allowables."]),
            row(["Cooling approach", "`unresolved cooling allowance`", "May reserve internal volume; do not model holes/passages."]),
            row(["Coating", "`thermal/environmental coating placeholder`", "May reserve surface tag only."]),
            row(["Root/platform", "`generic root block placeholder`", "May model simple nonfunctional blocks; no attachment geometry."]),
            "",
            "## Stress, Creep, Fatigue, And Vibration Gates",
            "",
            row(["Gate", "Current Screen", "CAD Consequence"]),
            row(["---", "---", "---"]),
            row(["Centrifugal stress", "`not solved`", "Detailed blade-root and real section CAD blocked."]),
            row(["Gas bending stress", "`not solved`", "Final airfoil thickness and platform CAD blocked."]),
            row(["Creep", "`not solved for 1500-1700 K gas band`", "Material and cooling CAD blocked."]),
            row(["Fatigue", "`not solved`", "Fillets, root detail, and inspection intervals blocked."]),
            row(["Blade vibration", "`not solved`", "Mode-tuned blades and shroud decisions blocked."]),
            row(["Overspeed", "`bounded by TF-CALC-000029 placeholder only`", "Containment and root-detail CAD blocked."]),
            "",
            "## Inspection Geometry Reservations",
            "",
            "- Conceptual casing CAD should reserve borescope/access zones near front, mid, and rear stage groups.",
            "- Conceptual rotor CAD should reserve witness/inspection bands, but no real inspection procedure or acceptance limit is defined.",
            "- Conceptual blade CAD should keep simplified platforms visible and avoid hidden functional root details.",
            "",
            "## CAD Readiness Finding",
            "",
            "Conceptual internal turbine CAD may proceed with simplified rotor/stator airfoil solids, generic hub/mean/tip sections, nonfunctional platform blocks, and inspection-volume reservations.",
            "",
            "Detailed blade-detail CAD remains blocked for any build, procurement, solver claim, stress claim, cooling claim, manufacturing drawing, or operating-limit claim.",
            "",
            "## Required Follow-On Work",
            "",
            "- Add reviewed mean-line/aero loss model and reaction distribution.",
            "- Add solver-backed or reviewed stress, creep, fatigue, vibration, and cooling checks.",
            "- Add tip-clearance and casing thermal-growth checks from `TF-CALC-000030` to the CAD recipe gate.",
            "- Keep airfoil geometry non-coordinate, generic, and clearly conceptual until those gates close.",
            "",
        ]
    )
    return "\n".join(lines)


def rotor_dynamic_report() -> str:
    speed_rows = []
    for percent in [100, 110, 120]:
        speed = RPM * percent / 100.0
        omega = 2.0 * math.pi * speed / 60.0
        energy = 0.5 * ROTOR_INERTIA_KG_M2 * omega**2 / 1e9
        speed_rows.append((f"{percent}%", f"{speed:.0f} RPM", f"{energy:.2f} GJ"))

    lines = [
        "# Brayton Turbine Rotor Dynamics And Overspeed Placeholder",
        "",
        "Serial: `TF-CALC-000029`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000008`, `TF-CALC-000017`, `TF-CALC-000026`, `TF-CALC-000028`",
        "",
        "## Purpose",
        "",
        "This report creates the first rotor-dynamic, bearing-span, critical-speed, and overspeed-energy placeholder for the `12` stage direct-speed turbine baseline.",
        "",
        "The goal is to identify whether conceptual internal turbine CAD needs rotor-dynamic reservations before detailed blade or rotor solids are modeled.",
        "",
        "This report is not a rotordynamic analysis, finite-element model, bearing design, shaft design, overspeed protection design, containment design, safety case, licensing basis, or operating procedure.",
        "",
        "## Boundary",
        "",
        "This report may define public-safe placeholder rotor mass, inertia, speed separation targets, bearing-span concerns, and overspeed-energy scaling.",
        "",
        "This report must not define final shaft dimensions, bearing specifications, containment design, material allowables, critical-speed certification, vendor data, or regulated operating procedures.",
        "",
        "## Rotor Basis",
        "",
        row(["Field", "Placeholder"]),
        row(["---", "---:"]),
        row(["Shaft speed", "`3600 RPM`"]),
        row(["Active aerodynamic stack", "`3.00 m`"]),
        row(["Rotor assembly envelope", "`5.25-6.25 m`"]),
        row(["Nominal shaft torque", f"`~{NOMINAL_TORQUE_KN_M:.0f} kN-m`"]),
        row(["Effective rotating mass", "`82,000 kg`"]),
        row(["Effective inertia", "`40,180 kg-m2`"]),
        row(["Stored energy at 100% speed", f"`~{STORED_ENERGY_GJ:.2f} GJ`"]),
        "",
        "## Overspeed Energy Scaling",
        "",
        row(["Speed Case", "Rotor Speed", "Stored Energy"]),
        row(["---", "---:", "---:"]),
    ]

    for item in speed_rows:
        lines.append(row([f"`{item[0]}`", f"`{item[1]}`", f"`{item[2]}`"]))

    lines.extend(
        [
            "",
            "Stored energy scales with speed squared. Any overspeed placeholder above nominal materially increases containment and trip-system burden.",
            "",
            "## Rotor-Dynamic Reservation Targets",
            "",
            row(["Topic", "Placeholder Target", "CAD Consequence"]),
            row(["---", "---", "---"]),
            row(["Bearing span", "`6.5-7.5 m preliminary reservation`", "Casing and foundation CAD should leave bearing/service volume."]),
            row(["First lateral critical", "`outside 0.75-1.25x running speed`", "No rotor CAD lock until reviewed model exists."]),
            row(["Torsional modes", "`separated from grid, generator, and trip excitations`", "Generator coupling CAD remains placeholder."]),
            row(["Thrust balance", "`unresolved axial load placeholder`", "Thrust bearing and balance-piston CAD blocked."]),
            row(["Overspeed protection", "`required, not designed`", "Trip hardware and containment CAD stay envelope-only."]),
            "",
            "## CAD Readiness Finding",
            "",
            "Conceptual CAD may include a simplified rotor drum, stage station planes, bearing envelope blocks, generator coupling placeholder, and overspeed-protection volume reservation.",
            "",
            "Detailed rotor, shaft, disk, blade-root, bearing, coupling, containment, and overspeed hardware CAD remains blocked until a reviewed rotor-dynamic model exists.",
            "",
            "## Required Follow-On Work",
            "",
            "- Build a real rotor finite-element or equivalent beam model.",
            "- Assign preliminary shaft/drum stiffness, bearing stiffness/damping, seal cross-coupling, and generator-coupling inertia.",
            "- Check lateral, torsional, and axial modes against running speed, grid frequency, trips, and blade passing frequency.",
            "- Revisit stored-energy containment after material and rotor geometry are no longer placeholders.",
            "",
        ]
    )
    return "\n".join(lines)


def casing_clearance_report() -> str:
    alpha_rotor = 14e-6
    alpha_casing = 12e-6
    rotor_delta_t = 650.0
    casing_delta_t = 520.0
    rotor_growth_front_mm = alpha_rotor * TIP_RADIUS_FRONT_M * rotor_delta_t * 1000.0
    rotor_growth_rear_mm = alpha_rotor * TIP_RADIUS_REAR_M * rotor_delta_t * 1000.0
    casing_growth_front_mm = alpha_casing * TIP_RADIUS_FRONT_M * casing_delta_t * 1000.0
    casing_growth_rear_mm = alpha_casing * TIP_RADIUS_REAR_M * casing_delta_t * 1000.0

    lines = [
        "# Brayton Turbine Casing Thermal Growth And Tip Clearance Placeholder",
        "",
        "Serial: `TF-CALC-000030`",
        "Status: ready-for-review",
        "Source artifacts: `TF-SPEC-000008`, `TF-CALC-000018`, `TF-CALC-000026`, `TF-CALC-000028`, `TF-CALC-000029`",
        "",
        "## Purpose",
        "",
        "This report creates a first casing thermal-growth, seal, and tip-clearance placeholder for the `12` stage / `0.85x` annulus turbine baseline.",
        "",
        "The goal is to define conceptual CAD clearance reservations before any internal turbine CAD is generated.",
        "",
        "This report is not a pressure-boundary design, casing stress analysis, thermal finite-element model, seal design, tip-clearance certification, inspection procedure, safety case, licensing basis, or operating procedure.",
        "",
        "## Boundary",
        "",
        "This report may define public-safe thermal-growth estimates, clearance-reservation bands, access zones, and unresolved casing/seal gates.",
        "",
        "This report must not define pressure-boundary thicknesses, stress allowables, seal manufacturing geometry, detailed regulated plant layout, vendor data, or regulated operating procedures.",
        "",
        "## Thermal Growth Proxy",
        "",
        row(["Location", "Rotor Radial Growth Proxy", "Casing Radial Growth Proxy", "Differential Proxy"]),
        row(["---", "---:", "---:", "---:"]),
        row(["Front stages", f"`{rotor_growth_front_mm:.1f} mm`", f"`{casing_growth_front_mm:.1f} mm`", f"`{rotor_growth_front_mm - casing_growth_front_mm:.1f} mm`"]),
        row(["Rear stages", f"`{rotor_growth_rear_mm:.1f} mm`", f"`{casing_growth_rear_mm:.1f} mm`", f"`{rotor_growth_rear_mm - casing_growth_rear_mm:.1f} mm`"]),
        "",
        "The proxy uses broad placeholder expansion coefficients and temperature deltas. It is useful only for CAD reservation, not clearance certification.",
        "",
        "## Clearance And Seal Reservation",
        "",
        row(["Feature", "Conceptual Reservation", "CAD Consequence"]),
        row(["---", "---:", "---"]),
        row(["Cold radial tip clearance band", "`8-12 mm`", "CAD may show visible radial clearance gap."]),
        row(["Hot running clearance target", "`4-8 mm placeholder`", "Requires thermal model before narrowing."]),
        row(["Front/rear differential growth allowance", "`~2-3 mm proxy`", "Stage groups need separate clearance notes."]),
        row(["Shaft end seals", "`envelope reservation only`", "No seal tooth/labyrinth geometry."]),
        row(["Borescope/access ports", "`front, mid, rear zones`", "May reserve service bosses without procedure detail."]),
        row(["Casing split/access", "`conceptual maintenance split`", "No flange bolt pattern or pressure-boundary detail."]),
        "",
        "## CAD Readiness Finding",
        "",
        "Conceptual internal CAD may proceed if the turbine casing keeps clearance bands visible, reserves seal volumes, reserves front/mid/rear inspection access, and avoids pressure-boundary or seal manufacturing detail.",
        "",
        "Detailed casing, tip seal, labyrinth, pressure-boundary, flange, bolt, thermal shield, and inspection-procedure CAD remains blocked until thermal and stress models exist.",
        "",
        "## Required Follow-On Work",
        "",
        "- Replace thermal-growth proxy with coupled rotor/casing thermal model.",
        "- Add pressure-boundary and casing stress placeholders before casing detail CAD.",
        "- Add leakage and seal-loss placeholder to turbine map work.",
        "- Couple casing growth to rotor dynamics, bearing supports, startup/shutdown transients, and trip cases.",
        "",
    ]
    return "\n".join(lines)


def main() -> None:
    write("brayton-turbine-map-placeholder.md", turbine_map_report())
    write("brayton-turbine-blade-detail-pre-cad-boundary.md", blade_detail_report())
    write("brayton-turbine-rotor-dynamics-overspeed-placeholder.md", rotor_dynamic_report())
    write("brayton-turbine-casing-clearance-thermal-growth-placeholder.md", casing_clearance_report())


if __name__ == "__main__":
    main()
