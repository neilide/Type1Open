"""Generate cassette stator winding layout diagram report.

Deterministic public-safe artifact for the TF-SPEC-000009 cassette induction
motor stator: 36 slots, 2 poles, 3 phases, double-layer lap winding with
15-slot coil pitch. Produces coil-to-slot maps and Mermaid wiring diagrams.
Not electromagnetic FEA, insulation coordination, or manufacturing release.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class WindingBasis:
    serial: str = "TF-CALC-000038"
    source_spec: str = "TF-SPEC-000009"
    source_geometry_report: str = "TF-CALC-000036"
    phases: int = 3
    poles: int = 2
    stator_slots: int = 36
    coil_pitch_slots: int = 15
    phase_names: tuple[str, ...] = ("A", "B", "C")


@dataclass(frozen=True)
class Coil:
    name: str
    phase: str
    layer: str
    go_slot: int
    return_slot: int


def wrap_slot(slot: int, total: int) -> int:
    return ((slot - 1) % total) + 1


def phase_for_slot(slot: int) -> str:
    return ("A", "B", "C")[(slot - 1) % 3]


def pole_for_slot(slot: int, total: int, poles: int) -> int:
    slots_per_pole = total // poles
    return 1 if slot <= slots_per_pole else 2


def layer1_coils(basis: WindingBasis) -> list[Coil]:
    coils: list[Coil] = []
    slots_per_pole = basis.stator_slots // basis.poles
    for phase_index, phase in enumerate(basis.phase_names):
        starts = [
            1 + phase_index + 3 * group
            for group in range(basis.stator_slots // (basis.phases * basis.poles))
        ]
        for coil_index, go_slot in enumerate(starts, start=1):
            if go_slot > slots_per_pole:
                continue
            coils.append(
                Coil(
                    name=f"{phase}{coil_index}",
                    phase=phase,
                    layer="top",
                    go_slot=go_slot,
                    return_slot=wrap_slot(go_slot + basis.coil_pitch_slots, basis.stator_slots),
                )
            )
    return coils


def layer2_coils(basis: WindingBasis) -> list[Coil]:
    coils: list[Coil] = []
    slots_per_pole = basis.stator_slots // basis.poles
    pole2_offset = slots_per_pole
    coils_per_phase = basis.stator_slots // (basis.phases * basis.poles)
    for phase_index, phase in enumerate(basis.phase_names):
        starts = [
            pole2_offset + 1 + phase_index + 3 * group
            for group in range(coils_per_phase)
        ]
        for coil_index, go_slot in enumerate(starts, start=coils_per_phase + 1):
            coils.append(
                Coil(
                    name=f"{phase}{coil_index}",
                    phase=phase,
                    layer="bottom",
                    go_slot=go_slot,
                    return_slot=wrap_slot(go_slot + basis.coil_pitch_slots, basis.stator_slots),
                )
            )
    return coils


def all_coils(basis: WindingBasis) -> list[Coil]:
    return layer1_coils(basis) + layer2_coils(basis)


def side_layer(coil: Coil, leg: str) -> str:
    """Physical slot placement: go leg toward bore side, return leg toward yoke side."""
    _ = coil
    return "bottom" if leg == "go" else "top"


def slot_occupancy(basis: WindingBasis, coils: list[Coil]) -> dict[int, list[tuple[str, str, str]]]:
    occupancy: dict[int, list[tuple[str, str, str]]] = {slot: [] for slot in range(1, basis.stator_slots + 1)}
    for coil in coils:
        occupancy[coil.go_slot].append((coil.name, side_layer(coil, "go"), "go"))
        occupancy[coil.return_slot].append((coil.name, side_layer(coil, "ret"), "ret"))
    for slot in occupancy:
        occupancy[slot].sort(key=lambda item: (0 if item[1] == "top" else 1, item[0]))
    return occupancy


def md_table(headers: list[str], rows: list[list[str]]) -> str:
    lines = [
        "| " + " | ".join(headers) + " |",
        "| " + " | ".join("---" for _ in headers) + " |",
    ]
    lines.extend("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join(lines)


def coil_table_rows(coils: list[Coil]) -> list[list[str]]:
    rows: list[list[str]] = []
    for coil in coils:
        rows.append(
            [
                f"`{coil.name}`",
                f"`{coil.phase}`",
                f"`{coil.layer}`",
                f"`{coil.go_slot}`",
                f"`{coil.return_slot}`",
                f"`{coil.return_slot - coil.go_slot if coil.return_slot > coil.go_slot else coil.return_slot + 36 - coil.go_slot}`",
            ]
        )
    return rows


def slot_table_rows(basis: WindingBasis, occupancy: dict[int, list[tuple[str, str, str]]]) -> list[list[str]]:
    rows: list[list[str]] = []
    for slot in range(1, basis.stator_slots + 1):
        entries = occupancy[slot]
        if not entries:
            detail = "`—`"
        else:
            detail = "<br>".join(
                f"`{name}` {layer}/{leg}" for name, layer, leg in entries
            )
        rows.append(
            [
                f"`{slot}`",
                f"`{phase_for_slot(slot)}`",
                f"`{pole_for_slot(slot, basis.stator_slots, basis.poles)}`",
                detail,
            ]
        )
    return rows


def mermaid_phase_belt(basis: WindingBasis) -> str:
    lines = ["```mermaid", "flowchart LR"]
    slots_per_pole = basis.stator_slots // basis.poles
    lines.append('    subgraph P1["Pole 1 — slots 1–18"]')
    lines.append("        direction LR")
    for slot in range(1, slots_per_pole + 1):
        phase = phase_for_slot(slot)
        lines.append(f'        S{slot}["{slot}<br>{phase}"]')
        if slot < slots_per_pole:
            lines.append(f"        S{slot} --- S{slot + 1}")
    lines.append("    end")
    lines.append('    subgraph P2["Pole 2 — slots 19–36"]')
    lines.append("        direction LR")
    for slot in range(slots_per_pole + 1, basis.stator_slots + 1):
        phase = phase_for_slot(slot)
        lines.append(f'        S{slot}["{slot}<br>{phase}"]')
        if slot < basis.stator_slots:
            lines.append(f"        S{slot} --- S{slot + 1}")
    lines.append("    end")
    lines.append(f"    S{slots_per_pole} --- S{slots_per_pole + 1}")
    lines.append("```")
    return "\n".join(lines)


def mermaid_coil_spans(coils: list[Coil]) -> str:
    lines = ["```mermaid", "flowchart TB"]
    for coil in coils[:6]:
        lines.append(
            f'    {coil.name.replace("-", "_")}["{coil.name}: slot {coil.go_slot} → slot {coil.return_slot}"]'
        )
    lines.append("```")
    return "\n".join(lines)


def mermaid_double_layer_example(occupancy: dict[int, list[tuple[str, str, str]]]) -> str:
    lines = ["```mermaid", "flowchart TB"]
    for slot in (1, 16, 19, 34):
        entries = occupancy[slot]
        label = "<br>".join(f"{name} ({layer} {leg})" for name, layer, leg in entries)
        lines.append(f'    SLOT{slot}["Slot {slot}<br>{label}"]')
    lines.append("```")
    return "\n".join(lines)


def mermaid_terminal_wye(basis: WindingBasis) -> str:
    phases = basis.phase_names
    return "\n".join(
        [
            "```mermaid",
            "flowchart TB",
            '    L1["Line L1<br>4.16 kV class"]',
            '    L2["Line L2"]',
            '    L3["Line L3"]',
            f'    PA["Phase {phases[0]} coil group<br>A1–A12 series-parallel TBD"]',
            f'    PB["Phase {phases[1]} coil group<br>B1–B12 series-parallel TBD"]',
            f'    PC["Phase {phases[2]} coil group<br>C1–C12 series-parallel TBD"]',
            '    N["Internal neutral<br>not brought out in first pass"]',
            "    L1 --> PA",
            "    L2 --> PB",
            "    L3 --> PC",
            "    PA --> N",
            "    PB --> N",
            "    PC --> N",
            "```",
        ]
    )


def mermaid_coil_graph(coils: list[Coil]) -> str:
    lines = ["```mermaid", "flowchart LR"]
    for phase in ("A", "B", "C"):
        phase_coils = [coil for coil in coils if coil.phase == phase]
        lines.append(f'    subgraph {phase}["Phase {phase} — {len(phase_coils)} coils"]')
        lines.append("        direction LR")
        for coil in phase_coils:
            node_go = f"{coil.name}g"
            node_ret = f"{coil.name}r"
            lines.append(f'        {node_go}["{coil.go_slot}"]')
            lines.append(f'        {node_ret}["{coil.return_slot}"]')
            lines.append(f"        {node_go} -- {coil.name} --> {node_ret}")
        lines.append("    end")
    lines.append("```")
    return "\n".join(lines)


def validate_occupancy(occupancy: dict[int, list[tuple[str, str, str]]]) -> None:
    for slot, entries in occupancy.items():
        if len(entries) != 2:
            raise ValueError(f"slot {slot} expected 2 coil sides, found {len(entries)}")
        layers = [entry[1] for entry in entries]
        if layers.count("top") != 1 or layers.count("bottom") != 1:
            raise ValueError(f"slot {slot} expected one top and one bottom side, found {layers}")


def build_report(basis: WindingBasis) -> str:
    coils = all_coils(basis)
    occupancy = slot_occupancy(basis, coils)
    validate_occupancy(occupancy)
    layer1 = layer1_coils(basis)
    layer2 = layer2_coils(basis)
    slots_per_pole = basis.stator_slots // basis.poles
    coils_per_phase = basis.stator_slots // (basis.phases * basis.poles)

    return f"""# Brayton Compressor Cassette Stator Winding Layout

> **Record status: active go-forward.** Supports **TF-SPEC-000009** cassette baseline: **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `{basis.serial}`
Status: `draft`
Source artifacts: `{basis.source_spec}`, `{basis.source_geometry_report}`

## Purpose

This artifact is the first **coil-to-slot wiring map** for the cassette stage induction motor stator selected in `{basis.source_geometry_report}` (`36` slots, `2` poles, `3` phases, `q = 6`).

It answers:

- how many physical coils exist in a **double-layer lap** winding;
- which slots each coil occupies;
- how phase belts repeat around the stator;
- how line terminals relate to phase groups at a conceptual level.

## Boundary

This is a **layout and teaching diagram**, not electromagnetic FEA, not turn count / strand count release, not insulation coordination, not connection resistance / surge / partial-discharge approval, and not manufacturing traveler release.

Turn count, parallel paths, terminal box detail, and `{basis.source_spec}` `760 A` line-current realization remain in `{basis.source_geometry_report}` / `TF-CALC-000033` until a vendor-style winding release closes them.

## Winding basis

| Field | Value |
| --- | --- |
| Stator slots | `{basis.stator_slots}` |
| Poles | `{basis.poles}` |
| Phases | `{basis.phases}` |
| Slots per pole per phase `q` | `{basis.stator_slots / (basis.poles * basis.phases):.0f}` |
| Winding type | Double-layer lap |
| Coil pitch | `{basis.coil_pitch_slots}` slot pitches (short-pitched by `{slots_per_pole - basis.coil_pitch_slots}` from `{slots_per_pole}`-slot pole pitch) |
| Coil groups per phase per layer | `{coils_per_phase}` |
| Total physical coils | `{len(coils)}` (`{len(layer1)}` top + `{len(layer2)}` bottom) |
| Slot numbering | `1–36` clockwise when viewed from the non-drive end (convention placeholder) |
| Phase belt order | `A`, `B`, `C` repeating every `3` slots |

## Single coil vs single slot

| Item | Count | Notes |
| --- | ---: | --- |
| Stator slots | `{basis.stator_slots}` | Iron pockets around the bore |
| Physical coils | `{len(coils)}` | One loop, two legs |
| Coil sides placed | `{len(coils) * 2}` | `{basis.stator_slots}` slots × `2` layers |
| Coil sides per slot | `2` | Top + bottom, from **different** coils |

**Rule:** one coil always spans **two slots** separated by roughly one pole pitch. A slot always holds **two coil sides** in this double-layer map — never two legs from the same coil.

## Phase belt around the stator

Phase sequence repeats every third slot. Pole 1 occupies slots `1–{slots_per_pole}`; pole 2 occupies slots `{slots_per_pole + 1}–{basis.stator_slots}`.

{mermaid_phase_belt(basis)}

## Layer 1 coils (top) — `{basis.phase_names[0]}1–{basis.phase_names[0]}6` pattern

Each phase has `{coils_per_phase}` coils in the first layer. Coil `{basis.phase_names[0]}1` is **not** slots `1` and `4`; slot `4` starts `{basis.phase_names[0]}2`. Coil `{basis.phase_names[0]}1` spans slots **`1 → 16`**.

{md_table(["Coil", "Phase", "Layer", "Go slot", "Return slot", "Span"], coil_table_rows(layer1))}

## Layer 2 coils (bottom) — `{basis.phase_names[0]}7–{basis.phase_names[0]}12` pattern

The second layer completes the lap winding and fills slots `{slots_per_pole + 1}–{basis.stator_slots}` as **go** sides while returning into pole-1 slots.

{md_table(["Coil", "Phase", "Layer", "Go slot", "Return slot", "Span"], coil_table_rows(layer2))}

## Example coil spans (phase A, layer 1)

{mermaid_coil_spans(layer1[:6])}

## Double-layer occupancy examples

{mermaid_double_layer_example(occupancy)}

## Full slot map — all `{basis.stator_slots}` slots

{md_table(["Slot", "Phase belt", "Pole", "Coils (name / layer / leg)"], slot_table_rows(basis, occupancy))}

## Coil-side graph (all `{len(coils)}` coils)

Each arrow is one physical coil from go slot to return slot.

{mermaid_coil_graph(coils)}

## Terminal connection — conceptual wye (first pass)

The `{basis.source_spec}` motor is a `4.16 kV` class induction machine. This diagram shows a **conceptual wye** termination only. Parallel-path count (`8`), series turns, and final `{basis.source_spec}` connection approval remain open.

{mermaid_terminal_wye(basis)}

## Naming convention

| Symbol | Meaning |
| --- | --- |
| `{basis.phase_names[0]}1` … `{basis.phase_names[0]}6` | Phase `{basis.phase_names[0]}`, top layer coil groups |
| `{basis.phase_names[0]}7` … `{basis.phase_names[0]}12` | Phase `{basis.phase_names[0]}`, bottom layer coil groups |
| `{basis.phase_names[1]}1` … `{basis.phase_names[1]}12`, `{basis.phase_names[2]}1` … `{basis.phase_names[2]}12` | Same pattern for phases `{basis.phase_names[1]}` and `{basis.phase_names[2]}` |
| go | First inserted coil side in the slot for that coil |
| ret | Return coil side `{basis.coil_pitch_slots}` slots ahead (wrapped at `{basis.stator_slots}`) |
| top / bottom | Double-layer placement inside the slot pocket |

## CAD / review notes

- `{basis.source_geometry_report}` and `TF-CALC-000037` still model **solid winding-pack placeholders**, not individual coil loops.
- After this layout is accepted, the next CAD pass may optionally split slot solids into top/bottom pack placeholders or keep one pack per slot for visual review.
- Propagation to full annular stator CAD should preserve slot numbering and phase belt order used here.

## Open items

1. Confirm slot `1` origin and clockwise vs counter-clockwise view with manufacturing / CAD.
2. Close series/parallel path count against `760 A` line current and estimated turns in `TF-CALC-000036`.
3. Replace conceptual wye with build-ready termination, insulation clearances, and surge / PD basis for `4.16 kV`.
4. Add end-winding routing diagram once axial stack and end-turn envelope exist in CAD.

## Summary

The cassette stage motor stator uses **`{basis.stator_slots}` slots** and **`{len(coils)}` double-layer coils** (`12` per phase). Each coil occupies **two slots**; each slot is shared by **two coils** on **top** and **bottom** layers. Phase `{basis.phase_names[0]}` coil `{basis.phase_names[0]}1` spans slots **`1` and `16`**, not `1` and `4`.
"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).with_name("brayton-compressor-cassette-stator-winding-layout.md"),
    )
    args = parser.parse_args()
    basis = WindingBasis()
    args.output.write_text(build_report(basis), encoding="utf-8")
    print(f"Wrote {args.output}")


if __name__ == "__main__":
    main()
