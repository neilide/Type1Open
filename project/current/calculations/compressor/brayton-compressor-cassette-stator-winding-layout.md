# Brayton Compressor Cassette Stator Winding Layout

> **Record status: active go-forward.** Supports **TF-SPEC-000009** cassette baseline: **6 installed / 4 running / 2 standby**, **17 stage cassettes**, **one embedded motor per stage**.


Serial: `TF-CALC-000038`
Status: `draft`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000036`

## Purpose

This artifact is the first **coil-to-slot wiring map** for the cassette stage induction motor stator selected in `TF-CALC-000036` (`36` slots, `2` poles, `3` phases, `q = 6`).

It answers:

- how many physical coils exist in a **double-layer lap** winding;
- which slots each coil occupies;
- how phase belts repeat around the stator;
- how line terminals relate to phase groups at a conceptual level.

## Boundary

This is a **layout and teaching diagram**, not electromagnetic FEA, not turn count / strand count release, not insulation coordination, not connection resistance / surge / partial-discharge approval, and not manufacturing traveler release.

Turn count, parallel paths, terminal box detail, and `TF-SPEC-000009` `760 A` line-current realization remain in `TF-CALC-000036` / `TF-CALC-000033` until a vendor-style winding release closes them.

## Winding basis

| Field | Value |
| --- | --- |
| Stator slots | `36` |
| Poles | `2` |
| Phases | `3` |
| Slots per pole per phase `q` | `6` |
| Winding type | Double-layer lap |
| Coil pitch | `15` slot pitches (short-pitched by `3` from `18`-slot pole pitch) |
| Coil groups per phase per layer | `6` |
| Total physical coils | `36` (`18` top + `18` bottom) |
| Slot numbering | `1–36` clockwise when viewed from the non-drive end (convention placeholder) |
| Phase belt order | `A`, `B`, `C` repeating every `3` slots |

## Single coil vs single slot

| Item | Count | Notes |
| --- | ---: | --- |
| Stator slots | `36` | Iron pockets around the bore |
| Physical coils | `36` | One loop, two legs |
| Coil sides placed | `72` | `36` slots × `2` layers |
| Coil sides per slot | `2` | Top + bottom, from **different** coils |

**Rule:** one coil always spans **two slots** separated by roughly one pole pitch. A slot always holds **two coil sides** in this double-layer map — never two legs from the same coil.

## Phase belt around the stator

Phase sequence repeats every third slot. Pole 1 occupies slots `1–18`; pole 2 occupies slots `19–36`.

```mermaid
flowchart LR
    subgraph P1["Pole 1 — slots 1–18"]
        direction LR
        S1["1<br>A"]
        S1 --- S2
        S2["2<br>B"]
        S2 --- S3
        S3["3<br>C"]
        S3 --- S4
        S4["4<br>A"]
        S4 --- S5
        S5["5<br>B"]
        S5 --- S6
        S6["6<br>C"]
        S6 --- S7
        S7["7<br>A"]
        S7 --- S8
        S8["8<br>B"]
        S8 --- S9
        S9["9<br>C"]
        S9 --- S10
        S10["10<br>A"]
        S10 --- S11
        S11["11<br>B"]
        S11 --- S12
        S12["12<br>C"]
        S12 --- S13
        S13["13<br>A"]
        S13 --- S14
        S14["14<br>B"]
        S14 --- S15
        S15["15<br>C"]
        S15 --- S16
        S16["16<br>A"]
        S16 --- S17
        S17["17<br>B"]
        S17 --- S18
        S18["18<br>C"]
    end
    subgraph P2["Pole 2 — slots 19–36"]
        direction LR
        S19["19<br>A"]
        S19 --- S20
        S20["20<br>B"]
        S20 --- S21
        S21["21<br>C"]
        S21 --- S22
        S22["22<br>A"]
        S22 --- S23
        S23["23<br>B"]
        S23 --- S24
        S24["24<br>C"]
        S24 --- S25
        S25["25<br>A"]
        S25 --- S26
        S26["26<br>B"]
        S26 --- S27
        S27["27<br>C"]
        S27 --- S28
        S28["28<br>A"]
        S28 --- S29
        S29["29<br>B"]
        S29 --- S30
        S30["30<br>C"]
        S30 --- S31
        S31["31<br>A"]
        S31 --- S32
        S32["32<br>B"]
        S32 --- S33
        S33["33<br>C"]
        S33 --- S34
        S34["34<br>A"]
        S34 --- S35
        S35["35<br>B"]
        S35 --- S36
        S36["36<br>C"]
    end
    S18 --- S19
```

## Layer 1 coils (top) — `A1–A6` pattern

Each phase has `6` coils in the first layer. Coil `A1` is **not** slots `1` and `4`; slot `4` starts `A2`. Coil `A1` spans slots **`1 → 16`**.

| Coil | Phase | Layer | Go slot | Return slot | Span |
| --- | --- | --- | --- | --- | --- |
| `A1` | `A` | `top` | `1` | `16` | `15` |
| `A2` | `A` | `top` | `4` | `19` | `15` |
| `A3` | `A` | `top` | `7` | `22` | `15` |
| `A4` | `A` | `top` | `10` | `25` | `15` |
| `A5` | `A` | `top` | `13` | `28` | `15` |
| `A6` | `A` | `top` | `16` | `31` | `15` |
| `B1` | `B` | `top` | `2` | `17` | `15` |
| `B2` | `B` | `top` | `5` | `20` | `15` |
| `B3` | `B` | `top` | `8` | `23` | `15` |
| `B4` | `B` | `top` | `11` | `26` | `15` |
| `B5` | `B` | `top` | `14` | `29` | `15` |
| `B6` | `B` | `top` | `17` | `32` | `15` |
| `C1` | `C` | `top` | `3` | `18` | `15` |
| `C2` | `C` | `top` | `6` | `21` | `15` |
| `C3` | `C` | `top` | `9` | `24` | `15` |
| `C4` | `C` | `top` | `12` | `27` | `15` |
| `C5` | `C` | `top` | `15` | `30` | `15` |
| `C6` | `C` | `top` | `18` | `33` | `15` |

## Layer 2 coils (bottom) — `A7–A12` pattern

The second layer completes the lap winding and fills slots `19–36` as **go** sides while returning into pole-1 slots.

| Coil | Phase | Layer | Go slot | Return slot | Span |
| --- | --- | --- | --- | --- | --- |
| `A7` | `A` | `bottom` | `19` | `34` | `15` |
| `A8` | `A` | `bottom` | `22` | `1` | `15` |
| `A9` | `A` | `bottom` | `25` | `4` | `15` |
| `A10` | `A` | `bottom` | `28` | `7` | `15` |
| `A11` | `A` | `bottom` | `31` | `10` | `15` |
| `A12` | `A` | `bottom` | `34` | `13` | `15` |
| `B7` | `B` | `bottom` | `20` | `35` | `15` |
| `B8` | `B` | `bottom` | `23` | `2` | `15` |
| `B9` | `B` | `bottom` | `26` | `5` | `15` |
| `B10` | `B` | `bottom` | `29` | `8` | `15` |
| `B11` | `B` | `bottom` | `32` | `11` | `15` |
| `B12` | `B` | `bottom` | `35` | `14` | `15` |
| `C7` | `C` | `bottom` | `21` | `36` | `15` |
| `C8` | `C` | `bottom` | `24` | `3` | `15` |
| `C9` | `C` | `bottom` | `27` | `6` | `15` |
| `C10` | `C` | `bottom` | `30` | `9` | `15` |
| `C11` | `C` | `bottom` | `33` | `12` | `15` |
| `C12` | `C` | `bottom` | `36` | `15` | `15` |

## Example coil spans (phase A, layer 1)

```mermaid
flowchart TB
    A1["A1: slot 1 → slot 16"]
    A2["A2: slot 4 → slot 19"]
    A3["A3: slot 7 → slot 22"]
    A4["A4: slot 10 → slot 25"]
    A5["A5: slot 13 → slot 28"]
    A6["A6: slot 16 → slot 31"]
```

## Double-layer occupancy examples

```mermaid
flowchart TB
    SLOT1["Slot 1<br>A8 (top ret)<br>A1 (bottom go)"]
    SLOT16["Slot 16<br>A1 (top ret)<br>A6 (bottom go)"]
    SLOT19["Slot 19<br>A2 (top ret)<br>A7 (bottom go)"]
    SLOT34["Slot 34<br>A7 (top ret)<br>A12 (bottom go)"]
```

## Full slot map — all `36` slots

| Slot | Phase belt | Pole | Coils (name / layer / leg) |
| --- | --- | --- | --- |
| `1` | `A` | `1` | `A8` top/ret<br>`A1` bottom/go |
| `2` | `B` | `1` | `B8` top/ret<br>`B1` bottom/go |
| `3` | `C` | `1` | `C8` top/ret<br>`C1` bottom/go |
| `4` | `A` | `1` | `A9` top/ret<br>`A2` bottom/go |
| `5` | `B` | `1` | `B9` top/ret<br>`B2` bottom/go |
| `6` | `C` | `1` | `C9` top/ret<br>`C2` bottom/go |
| `7` | `A` | `1` | `A10` top/ret<br>`A3` bottom/go |
| `8` | `B` | `1` | `B10` top/ret<br>`B3` bottom/go |
| `9` | `C` | `1` | `C10` top/ret<br>`C3` bottom/go |
| `10` | `A` | `1` | `A11` top/ret<br>`A4` bottom/go |
| `11` | `B` | `1` | `B11` top/ret<br>`B4` bottom/go |
| `12` | `C` | `1` | `C11` top/ret<br>`C4` bottom/go |
| `13` | `A` | `1` | `A12` top/ret<br>`A5` bottom/go |
| `14` | `B` | `1` | `B12` top/ret<br>`B5` bottom/go |
| `15` | `C` | `1` | `C12` top/ret<br>`C5` bottom/go |
| `16` | `A` | `1` | `A1` top/ret<br>`A6` bottom/go |
| `17` | `B` | `1` | `B1` top/ret<br>`B6` bottom/go |
| `18` | `C` | `1` | `C1` top/ret<br>`C6` bottom/go |
| `19` | `A` | `2` | `A2` top/ret<br>`A7` bottom/go |
| `20` | `B` | `2` | `B2` top/ret<br>`B7` bottom/go |
| `21` | `C` | `2` | `C2` top/ret<br>`C7` bottom/go |
| `22` | `A` | `2` | `A3` top/ret<br>`A8` bottom/go |
| `23` | `B` | `2` | `B3` top/ret<br>`B8` bottom/go |
| `24` | `C` | `2` | `C3` top/ret<br>`C8` bottom/go |
| `25` | `A` | `2` | `A4` top/ret<br>`A9` bottom/go |
| `26` | `B` | `2` | `B4` top/ret<br>`B9` bottom/go |
| `27` | `C` | `2` | `C4` top/ret<br>`C9` bottom/go |
| `28` | `A` | `2` | `A5` top/ret<br>`A10` bottom/go |
| `29` | `B` | `2` | `B5` top/ret<br>`B10` bottom/go |
| `30` | `C` | `2` | `C5` top/ret<br>`C10` bottom/go |
| `31` | `A` | `2` | `A6` top/ret<br>`A11` bottom/go |
| `32` | `B` | `2` | `B6` top/ret<br>`B11` bottom/go |
| `33` | `C` | `2` | `C6` top/ret<br>`C11` bottom/go |
| `34` | `A` | `2` | `A7` top/ret<br>`A12` bottom/go |
| `35` | `B` | `2` | `B7` top/ret<br>`B12` bottom/go |
| `36` | `C` | `2` | `C7` top/ret<br>`C12` bottom/go |

## Coil-side graph (all `36` coils)

Each arrow is one physical coil from go slot to return slot.

```mermaid
flowchart LR
    subgraph A["Phase A — 12 coils"]
        direction LR
        A1g["1"]
        A1r["16"]
        A1g -- A1 --> A1r
        A2g["4"]
        A2r["19"]
        A2g -- A2 --> A2r
        A3g["7"]
        A3r["22"]
        A3g -- A3 --> A3r
        A4g["10"]
        A4r["25"]
        A4g -- A4 --> A4r
        A5g["13"]
        A5r["28"]
        A5g -- A5 --> A5r
        A6g["16"]
        A6r["31"]
        A6g -- A6 --> A6r
        A7g["19"]
        A7r["34"]
        A7g -- A7 --> A7r
        A8g["22"]
        A8r["1"]
        A8g -- A8 --> A8r
        A9g["25"]
        A9r["4"]
        A9g -- A9 --> A9r
        A10g["28"]
        A10r["7"]
        A10g -- A10 --> A10r
        A11g["31"]
        A11r["10"]
        A11g -- A11 --> A11r
        A12g["34"]
        A12r["13"]
        A12g -- A12 --> A12r
    end
    subgraph B["Phase B — 12 coils"]
        direction LR
        B1g["2"]
        B1r["17"]
        B1g -- B1 --> B1r
        B2g["5"]
        B2r["20"]
        B2g -- B2 --> B2r
        B3g["8"]
        B3r["23"]
        B3g -- B3 --> B3r
        B4g["11"]
        B4r["26"]
        B4g -- B4 --> B4r
        B5g["14"]
        B5r["29"]
        B5g -- B5 --> B5r
        B6g["17"]
        B6r["32"]
        B6g -- B6 --> B6r
        B7g["20"]
        B7r["35"]
        B7g -- B7 --> B7r
        B8g["23"]
        B8r["2"]
        B8g -- B8 --> B8r
        B9g["26"]
        B9r["5"]
        B9g -- B9 --> B9r
        B10g["29"]
        B10r["8"]
        B10g -- B10 --> B10r
        B11g["32"]
        B11r["11"]
        B11g -- B11 --> B11r
        B12g["35"]
        B12r["14"]
        B12g -- B12 --> B12r
    end
    subgraph C["Phase C — 12 coils"]
        direction LR
        C1g["3"]
        C1r["18"]
        C1g -- C1 --> C1r
        C2g["6"]
        C2r["21"]
        C2g -- C2 --> C2r
        C3g["9"]
        C3r["24"]
        C3g -- C3 --> C3r
        C4g["12"]
        C4r["27"]
        C4g -- C4 --> C4r
        C5g["15"]
        C5r["30"]
        C5g -- C5 --> C5r
        C6g["18"]
        C6r["33"]
        C6g -- C6 --> C6r
        C7g["21"]
        C7r["36"]
        C7g -- C7 --> C7r
        C8g["24"]
        C8r["3"]
        C8g -- C8 --> C8r
        C9g["27"]
        C9r["6"]
        C9g -- C9 --> C9r
        C10g["30"]
        C10r["9"]
        C10g -- C10 --> C10r
        C11g["33"]
        C11r["12"]
        C11g -- C11 --> C11r
        C12g["36"]
        C12r["15"]
        C12g -- C12 --> C12r
    end
```

## Terminal connection — conceptual wye (first pass)

The `TF-SPEC-000009` motor is a `4.16 kV` class induction machine. This diagram shows a **conceptual wye** termination only. Parallel-path count (`8`), series turns, and final `TF-SPEC-000009` connection approval remain open.

```mermaid
flowchart TB
    L1["Line L1<br>4.16 kV class"]
    L2["Line L2"]
    L3["Line L3"]
    PA["Phase A coil group<br>A1–A12 series-parallel TBD"]
    PB["Phase B coil group<br>B1–B12 series-parallel TBD"]
    PC["Phase C coil group<br>C1–C12 series-parallel TBD"]
    N["Internal neutral<br>not brought out in first pass"]
    L1 --> PA
    L2 --> PB
    L3 --> PC
    PA --> N
    PB --> N
    PC --> N
```

## Naming convention

| Symbol | Meaning |
| --- | --- |
| `A1` … `A6` | Phase `A`, top layer coil groups |
| `A7` … `A12` | Phase `A`, bottom layer coil groups |
| `B1` … `B12`, `C1` … `C12` | Same pattern for phases `B` and `C` |
| go | First inserted coil side in the slot for that coil |
| ret | Return coil side `15` slots ahead (wrapped at `36`) |
| top / bottom | Double-layer placement inside the slot pocket |

## CAD / review notes

- `TF-CALC-000036` and `TF-CALC-000037` still model **solid winding-pack placeholders**, not individual coil loops.
- After this layout is accepted, the next CAD pass may optionally split slot solids into top/bottom pack placeholders or keep one pack per slot for visual review.
- Propagation to full annular stator CAD should preserve slot numbering and phase belt order used here.

## Open items

1. Confirm slot `1` origin and clockwise vs counter-clockwise view with manufacturing / CAD.
2. Close series/parallel path count against `760 A` line current and estimated turns in `TF-CALC-000036`.
3. Replace conceptual wye with build-ready termination, insulation clearances, and surge / PD basis for `4.16 kV`.
4. Add end-winding routing diagram once axial stack and end-turn envelope exist in CAD.

## Summary

The cassette stage motor stator uses **`36` slots** and **`36` double-layer coils** (`12` per phase). Each coil occupies **two slots**; each slot is shared by **two coils** on **top** and **bottom** layers. Phase `A` coil `A1` spans slots **`1` and `16`**, not `1` and `4`.
