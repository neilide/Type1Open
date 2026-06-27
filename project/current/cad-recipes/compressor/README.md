# Compressor CAD Recipes — Design Authority

Go-forward SolidWorks and CAD work for the Civilization Engine compressor uses the **cassette architecture** under **`TF-SPEC-000009`**.

## Active go-forward CAD

| Serial | Path | Purpose |
| --- | --- | --- |
| `TF-CADREC-000004` | `cassette-stage-01/cassette-stage-01-motor-section-solidworks-request.json` | Stage 01 induction motor section |
| `TF-CADREC-000005` | `cassette-stage-01/cassette-stage-01-stator-unit-cell-solidworks-request.json` | Stator unit-cell lamination + coil assembly |
| — | `cassette-stage-01/cassette-stage-01-stator-full-ring-lamination-sheet-solidworks-request.json` | Full 36-slot stator lamination sheet (single profile + coil construction circles) |
| — | `cassette-stage-01/cassette-stage-01-integrated-blisk-solidworks-request.json` | Cassette Stage 01 integrated blisk (mass-check basis) |

Active outputs live under `project/current/CAD files/TurboForge_Cassette_Compressor_*`.

## Superseded — Option B historical CAD

Do not treat these as the current compressor design path:

| Serial | Path | Notes |
| --- | --- | --- |
| `TF-CADREC-000001` | `option-b-revised-aero.recipe.json` | 32-stage Option B representative row |
| `TF-CADREC-000002` | `stages-02-32/` | Stages 02–32 integrated-blisk requests |
| `TF-CADREC-000003` | `stack-assembly/option-b-32-stage-rotor-stator-stack-solidworks-request.json` | Full 32-stage stack |
| `TF-CADREC-HIST-000001` | `option-b-revised-aero.recipe.history/` | Option B bridge history |
| — | `round-*/` | Integrated-blisk driver learning rounds |
| — | `stack-assembly/option-b-stage-01-04-physical-module-*` | Option B physical module smoke test |

These folders remain for driver learning, integrated-blisk maturity, and traceability only.

## Settled architecture reminder

```text
6 installed compressor trains
4 running + 2 standby
17 powered cassettes per train
1 embedded 4.16 kV induction motor per cassette
```

Calculation index: `project/current/calculations/compressor/README.md`
