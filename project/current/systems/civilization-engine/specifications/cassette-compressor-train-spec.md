# CassetteCompressorTrain Component Specification

Serial: `TF-SPEC-000009`
Status: **active compressor design authority**
Supersedes for active design: **`TF-SPEC-000007` (`ElectricCompressorTrain` / Option B single-motor train)**
Source artifacts: `TF-SPEC-000006`, `TF-SPEC-000007`, `TF-CALC-000001`, `TF-CALC-000005`, `TF-CALC-000012`, `TF-CALC-000031`, `TF-CALC-000032`, `TF-CALC-000033`, `TF-CALC-000034`, `TF-CALC-000035`, `TF-CALC-000036`, `TF-CALC-000037`, `TF-CALC-000038`, `TF-CALC-000039`, `TF-CALC-000040`

## Design Authority Notice

> **Use this specification for all current Civilization Engine compressor and embedded-motor design work.**

Settled architecture decisions carried here:

| Decision | Active basis |
| --- | --- |
| Compressor train topology | `6` installed / `4` running / `2` standby helium compressor trains |
| Stage architecture | `17` powered rotor–stator cassettes per running train |
| Motor architecture | **One `4.16 kV` embedded induction motor per stage cassette** (not one motor per whole train) |
| Aerodynamic row model | Conventional axial rotor + stator rows per cassette |
| Bearing baseline | Per-cassette rotor stub with **2 tilting-pad journal + 1 thrust** fluid-film bearings |
| Active motor geometry loop | `TF-CALC-000036` full geometry screen + `TF-CALC-000037` stator unit-cell coupon before full annular stator acceptance |
| Motor topology invariants | **`TF-INV-000001`–`000003`** — see [Architecture Invariants](#architecture-invariants-locked) |

Do **not** treat **`TF-SPEC-000007`**, Option B **`32` stage / single-motor** assumptions, or legacy `project/current/cad-recipes/compressor/option-b-*` paths as the current compressor authority unless explicitly mining them for reusable aero or CAD patterns.

## Go-Forward Artifact Registry

| Kind | Serial / path | Role |
| --- | --- | --- |
| Component spec | **`TF-SPEC-000009`** (this file) | Active compressor + embedded-motor authority |
| Calc index | `calculations/compressor/README.md` | Active vs superseded calculation reports |
| CAD index | `cad-recipes/compressor/README.md` | Active vs superseded SolidWorks recipes |
| Sweet spot | `TF-CALC-000031` | 6/4 train + 17-stage cassette selection |
| Motor sizing | `TF-CALC-000032`, `TF-CALC-000033` | 4.16 kV embedded motor basis |
| Motor section | `TF-CALC-000035`, `TF-CALC-000036` | Rotor/stator section + geometry screen |
| Stator unit cell | `TF-CALC-000037`, `TF-CADREC-000005` | Lamination + coil assembly coupon |
| Stator lamination mounting | `TF-CALC-000041` | Yoke through-bolts to support spine; clearance holes staggered from ducts |
| Slot/yoke analysis | `TF-CALC-000040` | IR cross-section areas and flux screens |
| Stage 01 motor CAD | `TF-CADREC-000004` | Motor section SolidWorks request |
| Superseded spec | `TF-SPEC-000007` | Option B single-motor train (historical) |
| Superseded CAD | `TF-CADREC-000001`–`000003`, `round-*`, `stack-assembly/option-b-*` | Option B learning artifacts |

## Table Of Contents

- [Purpose](#purpose)
- [Safety And Publication Boundary](#safety-and-publication-boundary)
- [Source Basis](#source-basis)
- [Component Role](#component-role)
- [Fixed Cassette Compressor Basis](#fixed-cassette-compressor-basis)
- [Selected Architecture](#selected-architecture)
- [Modular Cassette Architecture](#modular-cassette-architecture)
- [Motor Topology Invariants (Locked)](#motor-topology-invariants-locked)
- [Architecture Invariants (Locked)](#architecture-invariants-locked)
- [Aerodynamic And Mechanical Envelope](#aerodynamic-and-mechanical-envelope)
- [Cassette Motor Basis](#cassette-motor-basis)
- [Power Electronics And Electrical Distribution Boundary](#power-electronics-and-electrical-distribution-boundary)
- [Bearing And Rotor-Dynamic Boundary](#bearing-and-rotor-dynamic-boundary)
- [Cooling And Seal Boundary](#cooling-and-seal-boundary)
- [Controls And Fault Boundary](#controls-and-fault-boundary)
- [CAD And Manufacturing Boundary](#cad-and-manufacturing-boundary)
- [Required Follow-On Artifacts](#required-follow-on-artifacts)
- [Acceptance Criteria](#acceptance-criteria)
- [Open Items](#open-items)

## Purpose

This specification defines the first public-safe `CassetteCompressorTrain` concept for the Civilization Engine closed helium Brayton loop.

The concept reopens the `6` installed / `4` running / `2` standby compressor architecture, but replaces a single large external compressor motor with one embedded induction motor per compressor stage cassette.

The purpose is to establish a component-level specification for the cassette architecture before any CAD, motor electromagnetic design, rotor-dynamic model, or vendor review is claimed.

This specification is not a build-ready compressor design, motor design, power-electronics design, bearing design, pressure-boundary design, insulation coordination study, cooling design, procurement specification, safety case, or construction package.

## Safety And Publication Boundary

The `CassetteCompressorTrain` is specified only as public-safe balance-of-plant turbomachinery architecture.

It must not include restricted reactor-core geometry, fuel details, classified or export-controlled nuclear design information, vendor proprietary compressor or motor data, operational security-sensitive plant protection logic, or build-ready nuclear plant details.

Any real compressor vendor data, motor vendor data, regulated plant information, controlled analysis output, or safety-class design detail must stay outside this repository unless reviewed and cleared through the applicable compliance process.

## Source Basis

- `TF-SPEC-000006`: Closed helium Brayton loop specification.
- `TF-SPEC-000007`: Current `ElectricCompressorTrain` component specification and Option B baseline context.
- `TF-CALC-000001`: Brayton helium compressor first-pass thermodynamic and conceptual sizing check.
- `TF-CALC-000005`: Motor-generator package first-pass model.
- `TF-CALC-000012`: Public motor feasibility screen.
- `TF-CALC-000031`: Cassette compressor `6` installed / `4` running motor-rotor sweet-spot study.
- `TF-CALC-000032`: Embedded stage motor pole-sizing study.
- `TF-CALC-000033`: Cassette induction motor first detailed design pass.
- `TF-CALC-000034`: Cassette active magnetic bearing and touchdown-bearing first detailed design pass. Its `10.6 t` rotor-mass basis is superseded for this specification by the manual SolidWorks mass check below.
- `TF-CALC-000035`: Cassette motor rotor/stator section first-pass design, including stationary stator mass, rotating induction rotor mass, radial stack, and low-slip rotor-heat target.
- `TF-CALC-000036`: Cassette induction motor geometry screen selecting a `36` slot stator and `46` bar squirrel-cage rotor CAD seed while flagging high electrical loading and rotor back-iron saturation risk in the compact `95 mm` active stack.
- `TF-CALC-000037`: Cassette stator unit-cell iteration defining a `3` tooth / `2` slot review coupon with tooth shoes, tooth stems, slot liners, wedges, solid winding-pack placeholders, lamination witness lines, and first visual/numeric gates.
- `TF-CALC-000038`: Cassette stator winding layout defining the first `36`-slot, `2`-pole, `3`-phase double-layer lap coil-to-slot map with Mermaid wiring diagrams and conceptual wye termination.
- Manual SolidWorks mass check: `project/current/CAD files/TF Cassette Blisk system/Stage 1 mass check.SLDPRT`, titanium material, `50.959 kg` for the adjusted Stage 01 cassette integrated blisk.

## Component Role

The `CassetteCompressorTrain` compresses helium from the low-pressure side of the Brayton loop to the high-pressure side.

Primary responsibilities:

- Accept helium near the current compressor inlet state.
- Provide approximately `2:1` pressure ratio across each running compressor train.
- Support full-loop operation with `4` running compressor trains and `2` standby compressor trains.
- Distribute compressor shaft work across embedded induction motors, one motor per stage cassette.
- Maintain a standard axial `rotor + stator` aerodynamic model for this specification pass.
- Keep motor, cooling, and electrical insulation systems sealed away from the Brayton helium gas path.
- Reserve interfaces for fluid-film bearings, seals, anti-surge control, cassette-level monitoring, and optional active magnetic bearing trade-study features.

## Fixed Cassette Compressor Basis

| Quantity | Selected Specification Basis |
| --- | ---: |
| Working fluid | `helium` |
| Compressor inlet pressure | `3.75 MPa` |
| Compressor inlet temperature | `325 K` |
| Compressor pressure ratio | `2.0` |
| Compressor discharge pressure | `7.5 MPa` |
| Compressor discharge temperature estimate | `446 K` |
| Full heat-source interface | `2 GWth` |
| Total helium mass flow | `550 kg/s` |
| Installed compressor trains | `6` |
| Running compressor trains | `4` |
| Standby compressor trains | `2` |
| Mass flow per running train | `137.5 kg/s` |
| Power per running train | `86.7 MWe` |
| Total running compressor power | `347 MWe` |

The thermodynamic values are inherited from the first-pass compressor basis. They remain conceptual and must be replaced or confirmed by a reviewed Brayton loop model, real helium properties, pressure-loss model, and compressor map.

## Selected Architecture

Use a `17` stage cassette compressor as the first cassette architecture basis:

```text
inlet transition / guide placeholder
-> 17 powered rotor-stator cassettes
-> exit guide / diffuser placeholder
-> pressure casing and service interfaces
```

Each powered cassette contains:

- one axial compressor rotor row;
- one corresponding compressor stator row;
- one embedded radial-flux induction motor sized for that stage's share of compressor work;
- stator carrier, inner shroud, seal land, and leakage-control placeholders;
- cooling and electrical feed interfaces isolated from the Brayton helium stream;
- instrumentation placeholders for temperature, vibration, winding health, and cassette status.

The selected cassette architecture keeps conventional compressor stators. Counter-rotating rotor-only or hybrid counter-rotating layouts are not part of this specification pass.

## Modular Cassette Architecture

Each of the `17` powered stages is a **fully independent mechanical module**. A running compressor train is a bolted chain of cassettes, not one continuous shaft spanning all stages.

Per cassette module:

- one axial compressor rotor row on a **short rotor stub** (~one stage pitch / cassette axial envelope);
- one corresponding compressor stator row;
- one embedded radial-flux induction motor (stationary stator inside the rotating hub envelope);
- **two tilting-pad journal bearings** and **one tilting-pad thrust bearing** on the stub;
- own filtered bearing-oil loop branch (may share plant headers but not fluid with stator coolant);
- own sealed stator dielectric-liquid duct loop per cassette (inter-lamination yoke ducts + end-plate manifolds);
- cassette flange / stud pattern for train assembly and service removal.

```text
stationary service bore / support spine
-> stationary laminated stator stack, windings, yoke ducts, end plates
-> radial air gap
-> rotor stub: squirrel-cage / sleeve + back iron + blisk row
-> journal bearing A / journal bearing B / thrust bearing (on stub, per cassette)
-> cassette housing / flange interfaces
```

Train-level placeholders from earlier passes (`2.6-3.5 t` single rotating package, `2.0-2.4 m` bearing span across all stages, shared tie drum) are **superseded** by this modular model. Rotor-dynamic analysis applies **per stub** and to the coupled train only for alignment and assembly tolerance studies.

## Motor Topology Invariants (Locked)

**Serial:** `TF-INV-000001`  
**Machine-readable:** `systems/civilization-engine/invariants/cassette-motor-topology.json`  
**Validator:** `calculations/compressor/cassette_motor_topology.py`

This is an **inverted radial-flux** embedded motor, not a conventional outrunner/inrunner with the stator OD as a free external surface.

```text
center → outside (radial)
  stationary service bore / spine
  → stator yoke, slots, windings (stationary)
  → stator tooth tips at OUTER diameter
  → motor air gap (~2 mm)
  → induction rotor cage / sleeve / back iron (rotating with blisk)
  → hub / helium flowpath boundary (outboard of rotor)
```

**Locked rules — any motor, cooling, or lamination artifact must satisfy these before claiming pass:**

| ID | Rule |
| --- | --- |
| INV-001 | `stator_outer_radius_mm < rotor_inner_radius_mm` — air gap is at **stator OD** |
| INV-002 | **No** sealed coolant jacket, fluorocarbon volume, or process-fluid boundary on stator OD |
| INV-003 | Stator cooling via **inter-lamination axial ducts** and/or **end-plate manifolds** only |
| INV-004 | Primary helium pressure boundary is **outboard of the rotating rotor**, not at stator tooth tips |

**Forbidden assumptions:** treating stator OD as machine casing; radial outward jacket heat rejection; coolant manifold between stator teeth and rotor.

**Agent / MCP requirement:** read this section (or run `python calculations/compressor/cassette_motor_topology.py` from `project/current`) before authoring or accepting motor thermal, magnetic, or cooling calcs.

**Compromised artifact:** none for stator cooling — `TF-CALC-000039` rewritten for inter-lamination duct basis (2026-06-17).

## Architecture Invariants (Locked)

**Registry:** `systems/civilization-engine/invariants/registry.json`  
**Preflight:** `python tools/check_invariants.py` (repository root)  
**Agent checklist:** `docs/ANALYSIS_PREFLIGHT.md`

| Serial | Subject | One-line rule |
| --- | --- | --- |
| `TF-INV-000001` | Inverted motor topology | Stator OD = air gap; rotor outside stator; no OD coolant jacket |
| `TF-INV-000002` | Helium vs stator | Zero He through stator stack; He not stator coolant; He boundary outboard of rotor |
| `TF-INV-000003` | Bearing mounting | 2 journal + 1 thrust per cassette stub; no train-level spanning shaft as go-forward |

New calculations and CAD recipes **must** declare `requiredInvariants` in `manifest.json` and pass preflight before `ready-for-review`.

## Aerodynamic And Mechanical Envelope

| Field | Selected Specification Basis |
| --- | ---: |
| Compressor model | `standard axial rotor + stator` |
| Stage count | `17` |
| Rotor rows | `17` |
| Stator rows | `17` |
| Approximate speed | `6,500 RPM` |
| Tip diameter | `0.90 m` |
| Hub-to-tip ratio | `0.75` |
| Hub diameter | `0.675 m` |
| Stage pressure ratio | `1.0416` |
| Tip speed | `306 m/s` |
| Axial velocity | `89 m/s` |
| Flow coefficient | `0.29` |
| Stage loading coefficient | `0.39` |
| Active aerodynamic stack length placeholder | `1.87 m` |
| Rotor assembly length placeholder | `2.77 m` |
| Casing length placeholder | `3.47 m` |
| Casing outer diameter placeholder | `1.20 m` |

These values are layout placeholders only. They do not approve blade count, airfoil geometry, compressor map, stall/surge margin, tip clearance, axial gap, casing thickness, manufacturing tolerances, or rotor dynamics.

## Cassette Motor Basis

Each of the `17` powered stage cassettes uses an induction motor. Permanent magnet rotor options are deliberately excluded from this specification pass.

| Field | Selected Specification Basis |
| --- | ---: |
| Motor type | `radial-flux annular induction motor` |
| Motors per running compressor train | `17` |
| Per-stage motor power | `5.10 MWe` |
| Per-stage motor torque | `7.49 kN-m` |
| Motor speed | `6,500 RPM` |
| Line voltage | `4.16 kV` |
| Pole count | `2` |
| Nominal slip thermal target | `0.6%` |
| Electrical frequency at slip target | `108.99 Hz` |
| Previous electrical screen slip | `1.2%` |
| Apparent power | `5.48 MVA` |
| Turns per phase placeholder | `6` |
| Parallel paths placeholder | `8` |
| Line current placeholder | `760 A` |
| Current per path placeholder | `95 A` |
| Geometry-screen turns per phase proxy | `424` |
| Geometry-screen volts per turn proxy | `5.7 V/turn` |
| Insulation build placeholder | `0.30 mm per side` |
| Insulated conductor diameter placeholder | `5.1 mm` |
| Cooling allowance placeholder | `4.0 mm` |
| Fill factor placeholder | `0.36` |
| Stationary stator inner radius | `110.0 mm` |
| Stationary stator yoke outer radius | `188.0 mm` |
| Stationary stator outer radius | `250.0 mm` |
| Stator slot count | `36` |
| Stator tooth tip width | `24.0 mm` |
| Stator unit-cell coupon | `3 teeth / 2 slots` |
| Unit-cell tooth stem width | `17.0 mm` |
| Unit-cell tooth shoe width / depth | `30.0 / 8.0 mm` |
| Unit-cell slot opening after liner | `7.5 mm` |
| Unit-cell winding-pack area proxy | `928 mm2/slot` |
| Unit-cell fill proxy | `0.14` |
| Winding-pack solid radial band | `194.0-244.0 mm` |
| Rotating induction rotor inner radius | `252.0 mm` |
| Rotor squirrel-cage bar count | `46` |
| Rotor bar radial band | `252.0-278.0 mm` |
| Rotor back-iron outer radius | `292.0 mm` |
| Rotating retaining sleeve outer radius | `300.0 mm` |
| Radial air gap | `2.0 mm` |
| Required motor radial envelope placeholder | `190.0 mm` |
| Required axial motor build placeholder | `95.0 mm` |
| Radial margin to motor OD limit | `2.5 mm` |
| Axial margin placeholder | `15.0 mm` |
| Per-stage heat rejection placeholder | `104 kWth` |
| Rotor I2R loss at slip target | `31 kWth` |
| Stator and other loss at slip target | `73 kWth` |
| Stationary stator section mass placeholder | `97.6 kg/stage` |
| Rotating motor rotor section mass placeholder | `54.1 kg/stage` |
| Blisk plus motor rotor plus seal/balance mass | `127.1 kg/stage` |

The `4.16 kV` induction motor basis is selected because it avoids the low-voltage high-current penalty while avoiding the insulation and feedthrough burden of `10-13.8 kV` inside every cassette.

This is not an approved motor electromagnetic design. `TF-CALC-000036` selects the `36` slot / `46` bar geometry as the next CAD seed, not as proof that the compact motor is closed electromagnetically. The screen flags approximately `199 kPa` air-gap shear, `569 kA/m` electrical loading, and rotor back-iron saturation risk in the `95 mm` active stack; the next motor model must resolve that by proving aggressive cooling/current loading or relaxing the radial/axial allocation.

`TF-CALC-000037` supersedes the smooth/toothed-ring visual placeholder as the stator-detail feedback loop. Full annular stator CAD must inherit its local tooth shoe, tooth stem, slot liner, wedge, and winding-pack proportions from an accepted unit-cell coupon before the ring is treated as visually representative.

The motor section architecture is:

```text
stationary service bore / support spine
-> stationary laminated stator, windings, yoke ducts, and end-plate manifolds
-> radial air gap
-> rotating squirrel-cage / conductive-sleeve induction rotor
-> rotating back iron and retaining sleeve
-> cassette blisk hub / helium flowpath boundary
```

The `0.6%` slip target is selected for rotor thermal management. The earlier `1.2%` slip screen remains useful for frequency sensitivity, but it places about `62 kWth` into the rotating induction rotor. The revised target cuts that rotor heat placeholder to about `31 kWth`, shifting more loss into the stationary stator package where inter-lamination duct cooling is more manageable.

## Power Electronics And Electrical Distribution Boundary

The first electrical architecture placeholder is:

```text
plant bus / drive input class
-> transformer / converter package
-> cassette motor feeder segmentation
-> 17 embedded 4.16 kV induction stage motors per running compressor train
```

Required electrical boundaries:

- The plant bus remains a higher-level distribution boundary, not the default cassette motor voltage.
- Each cassette motor must be individually monitorable.
- The drive topology must define whether cassette motors are individually driven, grouped by banks, or controlled by segmented multi-output converters.
- Feeder routing, insulation coordination, partial discharge control, penetrations, and service disconnects remain future design items.
- A single cassette electrical fault must not be assumed benign until a fault-propagation and protection study exists.

## Bearing And Rotor-Dynamic Boundary

The cassette compressor bearing baseline is **oil-lubricated tilting-pad fluid-film bearings per cassette module** (Option A: discrete journal + thrust on a short rotor stub). Active magnetic bearings remain a trade-study option only.

Per-cassette rotating mass basis (from measured Stage 01 blisk + motor section placeholders):

| Field | Per-cassette basis |
| --- | ---: |
| Stage 01 cassette blisk CAD mass | `50.959 kg` |
| Motor rotor section mass placeholder | `54.1 kg/stage` |
| Blisk + motor rotor + seal/balance mass | `127.1 kg/stage` |
| Nominal operating speed | `6,500 RPM` |
| Cassette axial envelope (stage pitch) | `110.0 mm` |
| Rotor stub span placeholder | `80-110 mm` (within one cassette) |
| Radial journal bearings per cassette | `2` |
| Thrust bearing per cassette | `1` |
| Journal type | `tilting-pad placeholder` |
| Thrust type | `tilting-pad placeholder` |
| Bearing lubrication | `dedicated filtered oil loop branch per cassette` |
| Probe / instrumentation targets | per journal and thrust station |

**Superseded train-level placeholders** (do not use for new design): `2.0-2.4 m` bearing span, `2.6-3.5 t` / `5.0 t` single rotating package, `10.6 t` AMB mass basis from `TF-CALC-000034`.

The bearing-oil loop rejects heat to the stator dielectric-liquid cooling loop **only through an isolated heat exchanger** unless a contamination and insulation study approves shared fluid.

Each stub requires mode-shape, unbalance, stiffness/damping, oil-whirl, thrust, and coastdown screening before build-ready bearing housing CAD.

## Cooling And Seal Boundary

The cassette motor and bearing cooling systems must remain isolated from the Brayton helium inventory.

**Stator lamination boundary:** the stationary stator stack, slots, and windings see **zero helium mass flow**. Heat leaves by conduction through tooth/yoke iron into inter-lamination yoke ducts and end-plate manifolds. Helium may exist at the hub/flowpath wall outside the motor envelope but is not an approved stator coolant.

First-pass cooling architecture:

- Motor stators: **inter-lamination axial duct** cooling per cassette (`TF-INV-000001`, `TF-CALC-000039`).
- Rotor and airgap region: no helium contamination path; motor cooling outside the Brayton gas stream.
- Bearings: dedicated filtered oil per cassette; heat to stator dielectric loop via isolated HX.
- Power electronics: closed liquid cooling outside the compressor casing.

Required seal and leakage-control features:

- continuous inner flowpath wall at the rotor hub;
- stator inner shrouds or diaphragms;
- interstage seal placeholders between rotating and stationary hub-side features;
- casing/carrier bypass seals;
- electrical and cooling penetrations sealed outside the helium flowpath;
- leak detection for coolant-to-helium and helium-to-cassette boundaries.

No leakage rate, coolant chemistry, dielectric limit, pump sizing, or heat exchanger sizing is approved in this pass.

## Controls And Fault Boundary

The cassette architecture introduces new control and fault surfaces.

Required future control definitions:

- startup sequence for all cassette motors;
- normal acceleration path through the compressor map;
- part-load motor sharing and stage work distribution;
- anti-surge and bypass coordination;
- cassette motor trip response;
- single-cassette derate or trip policy;
- loss of cassette cooling;
- winding insulation fault;
- bearing oil pressure, temperature, filtration, or contamination fault;
- optional active magnetic bearing fault if an AMB trade option is retained;
- coastdown and rub/fault case;
- transition to standby compressor train.

The current specification does not approve operation with a failed powered cassette. Any degraded operation must be justified by a compressor map, motor control model, thermal model, and fault study.

## CAD And Manufacturing Boundary

This specification authorizes no build-ready CAD.

The next CAD pass may only create conceptual envelope placeholders after the following are explicitly represented:

- `17` stage rotor/stator stack envelope;
- cassette motor radial and axial motor build placeholders;
- cassette motor stator teeth, slot-fill winding-pack solids, squirrel-cage bars, end rings, rotor back iron, and retaining sleeve, when sourced from `TF-CALC-000036`;
- cassette stator tooth/slot/coil unit-cell coupon, when sourced from `TF-CALC-000037`, before another full annular stator pass is accepted;
- stator carrier and inner shroud placeholders;
- interstage seal placeholders;
- coolant and electrical routing placeholders;
- bearing, seal, and service access placeholders;
- non-build casing envelope.

Manufacturing assumptions are unresolved. Additive-manufactured blisk/drum features, induction rotor bars or sleeves, stator laminations, insulation, cooling channels, assembly pilots, balance planes, and inspection allowances must be modeled before manufacturing claims.

## Required Follow-On Artifacts

| Needed Artifact | Purpose |
| --- | --- |
| Cassette compressor row-by-row mean-line model | Replace the simple stage-loading screen with rotor/stator velocity triangles, de Haller/diffusion checks, and map placeholders. |
| Cassette motor electromagnetic model | Replace `TF-CALC-000033`, `TF-CALC-000035`, `TF-CALC-000036`, and `TF-CALC-000037` with air-gap flux, torque density, slip, saturation, harmonic, starting, rotor cage, end-ring, and loss estimates. |
| Cassette insulation and feedthrough screen | Define medium-voltage insulation build, partial-discharge margin, penetrations, and service disconnect assumptions. |
| Cassette cooling model | Inter-lamination duct basis per `TF-CALC-000039` / `TF-INV-000001`. |
| Per-cassette bearing housing CAD | Journal + thrust retainers, oil feeds, probe targets on stub. |
| Per-cassette stub rotor dynamics | Modal screen per module; train assembly tolerance stack. |
| Cassette flange / stud pattern | Module bolting, alignment pilots, service removal. |
| Rotor-dynamic and bearing model | Per-stub tilting-pad sizing; optional AMB comparison. |
| Physical assembly architecture | Define cassette stack sequence, module interfaces, seals, service access, and replacement strategy. |
| Conceptual CAD request | Keep motor CAD non-build, but represent the `TF-CALC-000037` unit-cell tooth shoes, stems, liners, wedges, winding packs, and lamination witness lines before propagating those features back to the `TF-CALC-000036` full annular stator. |

## Acceptance Criteria

This specification may advance from `draft` only when:

- the cassette architecture is registered in the project manifest;
- the `6` installed / `4` running thermodynamic basis remains traceable;
- the `17` stage compressor basis is linked to a row-by-row aero model;
- the `4.16 kV` induction motor basis is linked to a rotor/stator section model, geometry screen, stator unit-cell coupon, electromagnetic model, and insulation screen;
- motor cooling and helium isolation assumptions are explicit, with stator thermal basis passing **`TF-CALC-000039`** under **`TF-INV-000001`** / **`TF-INV-000002`**;
- per-cassette fluid-film bearing architecture (2 journal + 1 thrust per stub) is documented;
- motor/cooling calc runners import `cassette_motor_topology.py` or equivalent topology gate;
- no build-ready CAD, motor, bearing, insulation, or pressure-boundary claim is made without tool-produced evidence.

## Open Items

- Decide whether cassette motors are individually driven or bank-driven.
- Define motor feeder routing and service disconnection.
- Replace the first induction motor, motor-section, motor-geometry, and stator unit-cell passes with electromagnetic, rotor-cage, end-ring, thermal, and insulation calculations.
- Cut yoke duct solids in lamination kernel from `TF-CALC-000039` converged dimensions (in progress).
- Replace train-level rotor-dynamic placeholders with per-cassette stub models.
- Define cassette-level fault handling and whether any degraded operation is allowed.
- Define physical assembly, service, and inspection sequence.
