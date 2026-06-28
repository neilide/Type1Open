# Brayton Compressor Cassette Stator Slot/Yoke IR Analysis

> **Record status: active go-forward.** IR-replayed cross-section areas and flux screens for the cassette Stage 01 stator lamination stack.


Serial: `TF-CALC-000040`
Status: `ready-for-review`
Source artifacts: `TF-SPEC-000009`, `TF-CALC-000036`, `TF-CALC-000037`, `TF-CALC-000039`

## Purpose

This artifact replaces rectangular slot/yoke proxies from `TF-CALC-000037` with **Geometry IR section replay** integration for one slot pitch of the full-scale cassette stator lamination.

## Method

- Annulus + polar void cuts replayed from `COMP_STAGE_01_STATOR_FULL_RING_LAMINATION_STACK` Geometry IR.
- Area integration over one slot pitch wedge.
- Flux screens reuse the analytic pole-flux basis from `TF-CALC-000036` at `B_gap = 0.35 T`.

## Cross-Section Areas (per pitch)

| Region | Area |
| --- | --- |
| Gross annulus / pitch | `4398.2 mm²` |
| Gross slot void | `589.9 mm²` |
| Winding pocket void | `495.2 mm²` |
| Tooth iron | `1292.0 mm²` |
| Yoke iron | `1973.4 mm²` |
| Yoke duct void | `47.7 mm²` |
| Mounting bolt void | `0.0 mm²` |
| Inter-slot tip land | `0.0 mm²` |

## Ratios

| Ratio | Value |
| --- | --- |
| Slot void fraction | `13.4%` |
| Yoke-to-tooth area | `1.53` |

## Flux Density Screens

Flux path areas use the lumped analytic basis from `TF-CALC-000036` (`lumped_analytic_path_areas_tf_calc_000036`).

| Metric | IR Value | Limit |
| --- | --- | --- |
| Tooth flux area | `38988.0 mm²·stack` | analytic path |
| Yoke flux area | `7039.5 mm²·stack` | analytic path |
| Tooth flux density | `0.43 T` | `≤ 1.70 T` |
| Yoke flux density | `1.19 T` | `≤ 1.60 T` |
| Pole flux | `16.7 mWb` | analytic basis |

## Gates

| Gate | Result |
| --- | --- |
| `B_tooth ≤ 1.70 T` | pass |
| `B_yoke ≤ 1.60 T` | pass |
| IR provenance attached to lamination stack | pass |

## Required Next Work

- Cross-check IR areas against `TF-CALC-000037` unit-cell iteration deltas.
- Re-run after lamination end-stack or fillet geometry changes.
- Feed confirmed areas into electromagnetic FEA when that pass opens.
