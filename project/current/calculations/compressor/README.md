# Compressor Calculation Reports — Design Authority

Go-forward Civilization Engine compressor design uses the **cassette architecture** only.

## Active basis (`TF-SPEC-000009`)

| Quantity | Value |
| --- | ---: |
| Installed compressor trains | `6` |
| Running compressor trains | `4` |
| Standby compressor trains | `2` |
| Powered stages per train | `17` |
| Embedded motors per train | `17` (one per stage cassette) |
| Per-running-train power | `86.7 MWe` |
| Mass flow per running train | `137.5 kg/s` |
| Motor voltage class | `4.16 kV` induction |

## Active go-forward calculation reports

**Preflight:** run `python tools/check_invariants.py` from repository root before citing or extending these reports. See `docs/ANALYSIS_PREFLIGHT.md`.

| Serial | Report |
| --- | --- |
| `TF-CALC-000001` | `brayton-compressor-first-pass.md` — shared loop thermodynamics (train counts updated in later cassette work) |
| `TF-CALC-000031` | `brayton-compressor-6x4-motor-rotor-sweet-spot.md` — cassette sweet-spot / 17-stage selection |
| `TF-CALC-000032` | `brayton-compressor-embedded-stage-motor-pole-sizing.md` |
| `TF-CALC-000033` | `brayton-compressor-cassette-induction-motor-design.md` |
| `TF-CALC-000035` | `brayton-compressor-cassette-motor-section-design.md` |
| `TF-CALC-000036` | `brayton-compressor-cassette-induction-motor-geometry.md` |
| `TF-CALC-000037` | `brayton-compressor-cassette-stator-unit-cell-iteration.md` |
| `TF-CALC-000038` | `brayton-compressor-cassette-stator-winding-layout.md` — 36-slot double-layer coil-to-slot map |
| `TF-CALC-000039` | `brayton-compressor-cassette-stator-cooling-analysis.md` | Inter-lamination yoke duct + end-header thermal network (`TF-INV-000001`) |
| `TF-CALC-000040` | `brayton-compressor-cassette-stator-slot-yoke-ir-analysis.md` | IR cross-section areas and flux screens (flux area authority) |
| `TF-CALC-000041` | `brayton-compressor-cassette-stator-lamination-mounting-bolt-analysis.md` | Yoke through-bolt pattern, lamination clearance holes, clamp/load/creepage screens |

## Superseded — Option B / single-motor train lineage

Do not extend these for current design unless mining historical patterns:

| Serial | Report | Why superseded |
| --- | --- | --- |
| `TF-CALC-000002` | `brayton-compressor-trade-space.md` | Option B trade-space; cassette selected via `TF-CALC-000031` |
| `TF-CALC-000003` | `brayton-compressor-parametric-sweep-results.md` | Option B closeout (`6` running @ `91.7 kg/s`) |
| `TF-CALC-000004`–`000010` | rotor/map/blade/casing/electrical placeholders | Single external motor per train |
| `TF-CALC-000013` | `brayton-compressor-architecture-a-vs-b-recommendation.md` | Led to Option B, not cassette |
| `TF-CALC-000019` | `brayton-compressor-option-b-physical-geometry.md` | 20-stage Option B geometry |
| `TF-CALC-000022` | `brayton-compressor-option-b-meanline-velocity-triangles.md` | Option B mean-line |
| `TF-CALC-000025` | `brayton-compressor-option-b-revised-aero-geometry.md` | 32-stage Option B aero |
| — | `brayton-compressor-assembly-architecture.md` | 32-stage Option B physical module (local serial note: not `TF-CALC-000026` turbine report) |
| — | `brayton-compressor-option-b-stator-row-design.md` | Option B stator row |
| — | `brayton-compressor-option-b-stages-02-32-cad-design.md` | Option B multi-stage CAD design |

## Closed / rejected contingencies

| Serial | Report | Status |
| --- | --- | --- |
| `TF-CALC-000023` | `brayton-ejector-recuperator-screening.md` | rejected |
| `TF-CALC-000024` | `brayton-compressor-turbine-electric-drive-contingency.md` | rejected |

## Superseded within cassette lineage

| Serial | Report | Notes |
| --- | --- | --- |
| `TF-CALC-000034` | `brayton-compressor-cassette-bearing-design.md` | AMB pass superseded; fluid-film baseline in `TF-SPEC-000009` |

Component specification authority: `systems/civilization-engine/specifications/cassette-compressor-train-spec.md` (`TF-SPEC-000009`).
