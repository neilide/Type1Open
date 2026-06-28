# Closed Helium Brayton Loop Specification

## Fast-Reactor Power Conversion Variant

## Table Of Contents

- [1. System Purpose](#1-system-purpose)
- [2. Top-Level Design Targets](#2-top-level-design-targets)
- [3. Working Fluid](#3-working-fluid)
- [4. Nominal Pressure Architecture](#4-nominal-pressure-architecture)
- [5. Temperature Architecture](#5-temperature-architecture)
- [6. Reactor Heat-Addition Interface](#6-reactor-heat-addition-interface)
- [7. Compressor Package](#7-compressor-package)
  - [7.6 Single-Compressor Parameters Not Yet Defined](#76-single-compressor-parameters-not-yet-defined)
- [8. Turbine-Generator Package](#8-turbine-generator-package)
- [9. Recuperator](#9-recuperator)
- [10. Heat Rejection / Bottoming Interface](#10-heat-rejection--bottoming-interface)
- [11. Brayton Loop Flow Architecture](#11-brayton-loop-flow-architecture)
- [12. Control Philosophy](#12-control-philosophy)
- [13. First-Pass Simulation Values](#13-first-pass-simulation-values)
- [14. Design Rationale](#14-design-rationale)
- [15. Major Components To Represent In The Digital Model](#15-major-components-to-represent-in-the-digital-model)
- [16. Non-Goals](#16-non-goals)
- [17. Summary](#17-summary)

## 1. System Purpose

The Brayton loop converts reactor thermal power into grid electricity using a closed helium working-fluid cycle. The architecture favors high-temperature operation, electric compressor control authority, modular turbomachinery, recuperation, and redundant parallel compressor trains.

This document defines the public-safe high-level Brayton loop architecture for a reactor heat-source module feeding two turbine-generator trains. It is intended for simulation scaffolding, plant layout planning, thermal-cycle placeholders, component decomposition, and future 1:10 model planning.

This is not a reactor-core design, licensing basis, safety case, construction package, neutronics model, or operational procedure.

## 2. Top-Level Design Targets

| Parameter | Conceptual Target |
| --- | ---: |
| Reactor thermal interface per unit | 2 GWth |
| Net electric target per reactor module | about 1 GWe |
| Gross thermal-to-electric efficiency target | 48-55% |
| Working fluid | Helium |
| Reactor heat-source type | Fast-spectrum helium-cooled placeholder |
| Power conversion | Closed Brayton cycle |
| Compressor drive | Electric motor driven |
| Turbine drive | Generator coupled |
| Compressor package | 6 total compressors |
| Compressor operating mode | 4 running, 2 standby |
| Turbine package | 2 turbine-generator trains |
| Recuperation | High-effectiveness helium-to-helium recuperator |
| Heat rejection | Final helium cooler with optional Rankine or process-heat interface |

All values are first-pass conceptual placeholders for public-safe system modeling. They require expert review before any engineering use.

## 3. Working Fluid

Helium is the closed-loop Brayton working fluid.

Reasons:

- Chemically inert.
- Stable at high temperature.
- No phase change during normal operation.
- Compatible with high-temperature closed-cycle turbomachinery concepts.
- Suitable for public-safe power-conversion modeling without publishing reactor internals.

Known challenges:

- Low density requires high volumetric flow.
- Leakage control is a major design concern.
- Turbomachinery, seals, purification, and inventory control are important subsystem placeholders.

## 4. Nominal Pressure Architecture

### 4.1 Average Loop Pressure

```text
Average loop pressure: about 5 MPa
```

This is the nominal midpoint pressure for the closed helium loop.

### 4.2 High-Side Pressure

```text
Compressor discharge / reactor inlet interface pressure: about 7.5 MPa
```

This is the pressure after compression and recuperative preheat, entering the reactor heat-addition interface.

### 4.3 Low-Side Pressure

```text
Turbine exhaust / compressor inlet pressure: about 3.75 MPa
```

This assumes an approximate 2:1 pressure ratio across the compressor and turbine system.

### 4.4 Pressure Ratio

```text
Nominal pressure ratio: 2.0 : 1
```

A moderate pressure ratio is preferred for first-pass modeling because it supports efficiency, machinery life, controllability, and lower thermal-mechanical penalty.

## 5. Temperature Architecture

### 5.1 Compressor Inlet Temperature

```text
Compressor inlet helium temperature: 300-350 K
```

This assumes helium is cooled after recuperation and final heat rejection before entering the compressor package.

### 5.2 Compressor Discharge Temperature

```text
Compressor discharge temperature: 450-550 K
```

Exact value depends on compressor efficiency, pressure ratio, intercooling assumptions, and helium property modeling.

### 5.3 Recuperator Outlet / Reactor Inlet Temperature

```text
Reactor inlet helium temperature: 800-950 K
```

The recuperator preheats compressed helium before the reactor heat-source interface.

### 5.4 Reactor Outlet / Turbine Inlet Temperature

```text
Initial simulation turbine inlet temperature: 1,500-1,600 K
Stretch turbine inlet temperature: 1,700 K
```

These are high-temperature power-conversion placeholders. Materials, safety, licensing, and reactor-interface feasibility are not established by this document.

### 5.5 Turbine Exhaust Temperature

```text
Current calculated turbine exhaust temperature: about 1,250 K nominal
First-pass exhaust range across 1,500-1,700 K turbine inlet band: 1,175-1,331 K
```

This hot exhaust feeds the recuperator before optional bottoming heat recovery or final heat rejection. `TF-CALC-000015` supersedes the older `950-1,100 K` broad placeholder for the current `2:1` pressure architecture.

### 5.6 Recuperator Outlet Temperatures

```text
Cold-side helium after recuperator: 800-950 K
Hot-side helium after recuperator: about 700-900 K pending cycle reconciliation
```

The cold-side outlet feeds the reactor heat-source interface. The hot-side outlet feeds the optional bottoming system or final cooler. The hotter turbine exhaust basis from `TF-CALC-000015` means the final heat-rejection model should not use the older `450-650 K` recuperator hot-outlet placeholder without a full cycle reconciliation.

## 6. Reactor Heat-Addition Interface

### 6.1 Thermal Interface

```text
Thermal power per reactor heat-source interface: 2 GWth
```

The Brayton model treats the reactor as a black-box heat source with external thermal, pressure, flow, structural, control, and compliance interfaces.

### 6.2 Restricted Detail Boundary

The model must not include:

- fuel composition;
- enrichment;
- fuel fabrication details;
- isotopic inventory;
- neutron transport;
- criticality calculations;
- burnup calculations;
- control rod design;
- reactor internal geometry or material data;
- reprocessing chemistry;
- safeguards-sensitive information.

### 6.3 Placeholder Geometry Note

If a simulation or layout needs a reactor heat-source size proxy, it must use a non-actionable envelope placeholder and mark it as compliance-review required. Do not encode core power density or active-core geometry as design data in public artifacts.

## 7. Compressor Package

> **Active component specification:** `TF-SPEC-000009` (`CassetteCompressorTrain`) — `17` stage cassettes, **one embedded induction motor per stage**. **`TF-SPEC-000007` (`ElectricCompressorTrain` / Option B single-motor train) is superseded** and kept only as a historical reference.

### 7.1 Configuration

```text
Total compressors: 6
Normal running compressors: 4
Standby compressors: 2
```

### 7.2 Operating Philosophy

Four compressors normally share the required helium mass flow. Two standby compressors provide redundancy, online maintenance flexibility, startup/shutdown margin, emergency flow support, and graceful degradation after compressor trip.

### 7.3 Compressor Drive

Each running compressor train is electrically driven. The settled architecture uses **embedded stage motors** inside **`17` powered cassettes per train** (`TF-SPEC-000009`), not one external motor per whole compressor train.

Preferred conceptual architecture:

```text
Hermetic / canned / sealed cassette compressor module
(one embedded induction motor per stage cassette)
```

Design priorities:

- no rotating shaft penetration through the primary helium boundary;
- per-cassette tilting-pad fluid-film bearings (2 journal + 1 thrust per stub) per `TF-SPEC-000009`;
- variable-speed motor control;
- independent compressor control;
- fast ramp response for thermal management;
- compressor trip isolation valves;
- anti-surge bypass loop.

Post-baseline turbine-driven contingency note: `TF-CALC-000024` screens and rejects both turbine-electric compressor power islands and direct turbine-compressor modules for the current path. The **active** commercial-electric baseline is the **cassette compressor** per `TF-SPEC-000009`. The earlier **Option B** single-motor train in `TF-SPEC-000007` is superseded. The compact `10,900 RPM` compressor remains a mechanical reference only.

### 7.4 Compressor Power

```text
Total compressor electric load (4 running trains): ~347 MWe
Per running compressor train (TF-SPEC-000009): ~86.7 MWe
Per stage cassette motor (17 per train): ~5.10 MWe
```

These values follow the **`6` installed / `4` running / `2` standby** cassette basis in `TF-SPEC-000009`. Earlier first-pass ranges (`80-150 MWe` total, `20-40 MWe` per train) belonged to the superseded Option B single-motor train screen.

### 7.5 Compressor Control Modes

Each compressor train should support:

- variable speed;
- soft start;
- load sharing;
- surge avoidance;
- hot standby;
- emergency ramp;
- isolation after fault;
- bypass recirculation;
- independent trip logic.

### 7.6 Single-Compressor Parameters Not Yet Defined

The current architecture defines the compressor train count, operating mode, pressure ratio, inlet/discharge pressure targets, inlet/discharge temperature ranges, drive concept, and first-pass electric load range. It does not yet define the following single-compressor design parameters:

- mass flow per compressor;
- diameter / length;
- RPM;
- compressor stage count;
- blade geometry;
- pressure map;
- efficiency curve;
- material selection;
- bearing sizing;
- motor voltage/current;
- cooling method details.

These fields belong in the follow-on **`CassetteCompressorTrain`** component specification (`TF-SPEC-000009`) and should remain unresolved until the Brayton component schema and simulation scaffold exist. Do not extend unresolved fields from the superseded **`ElectricCompressorTrain`** specification (`TF-SPEC-000007`).

## 8. Turbine-Generator Package

### 8.1 Configuration

```text
Total turbine-generator trains: 2
Nominal turbine split: 50% / 50%
```

Each turbine receives hot helium from the reactor outlet manifold.

### 8.2 Function

The turbines extract work from high-temperature helium and drive electric generators. The compressors are electrically driven and are not shaft-coupled to the turbines. This decouples turbine output from compressor control and gives the plant more control authority during transients.

### 8.3 Turbine Conditions

```text
Turbine inlet pressure: about 7.5 MPa
Turbine inlet temperature: 1,500-1,700 K
Turbine exhaust pressure: about 3.75 MPa
Turbine exhaust temperature: 950-1,100 K
```

### 8.4 Generator Output

```text
Gross generator output target: 1.0-1.1 GWe
Net electric output target: 0.95-1.0 GWe
```

The difference is reserved for compressor load, plant auxiliaries, coolant purification, control systems, seal or inventory systems, and other balance-of-plant parasitics.

### 8.5 Train Sizing

Each turbine-generator train is modeled as:

```text
Thermal share: about 1 GWth equivalent helium flow
Gross electric output: 500-550 MWe
```

Two turbines provide redundancy, manageable machine size, maintenance flexibility, partial-load control, and reduced single-point failure exposure.

Post-baseline trade-space note: `TF-CALC-000011` challenges this two-train baseline and identifies `3` normally online turbine-generator trains as the preferred next whole-plant architecture candidate. The active first-pass loop values remain `2` trains until total change-limit checks are completed for turbine package sizing, trip-transient placeholders, bypass duty, recuperator response, compressor coordination, generator integration, hot-manifold changes, maintenance states, and validation scope.

Mechanical first-pass note: `TF-CALC-000014` started the preferred `3` train turbine package as a direct `3600 RPM` generator-speed architecture. `TF-CALC-000026` supersedes the earlier `9` stage blade/stator envelope as the active conceptual geometry baseline: `12` axial turbine stages per train, about `2.05-2.20 m` tip diameter, about `1.63 m` hub diameter, blade height growing from about `0.21 m` to `0.29 m`, and about `3.00 m` active aerodynamic stack length. These values remain placeholders pending turbine map, rotor dynamics, casing thermal-growth, material, cooling, seal, and cycle-consistency checks.

Turbine component note: `TF-SPEC-000008` carries the first `HeliumTurbineGeneratorTrain` component specification, with `TF-CALC-000026` carrying the current `12` stage geometry baseline and `TF-CALC-000027` through `TF-CALC-000030` carrying the turbine map, blade-detail pre-CAD boundary, rotor-dynamic/overspeed placeholder, and casing clearance/thermal-growth placeholder. Conceptual internal turbine CAD may proceed only inside those non-build boundaries; detailed blade, cooling, stress, rotor, casing, manufacturing, procurement, or operating-limit CAD remains blocked pending reviewed models.

## 9. Recuperator

### 9.1 Function

The recuperator transfers heat from hot turbine exhaust helium to cold compressed helium before the reactor heat-source interface. It improves Brayton efficiency by reducing the heat addition required to reach turbine inlet temperature.

### 9.2 Type

Preferred recuperator class:

```text
Compact high-temperature helium-to-helium heat exchanger
```

Candidate architectures:

- printed circuit heat exchanger;
- diffusion-bonded plate recuperator;
- ceramic-metallic hybrid recuperator;
- modular parallel recuperator banks.

### 9.3 Effectiveness Target

```text
Recuperator effectiveness range: 85-95%
Nominal first-pass value: 90%
```

### 9.4 Pressure Drop Budget

```text
Cold-side pressure drop target: less than 2% of loop pressure
Hot-side pressure drop target: less than 2% of loop pressure
Stretch total recuperator pressure loss: less than 3% combined
```

### 9.5 Thermal Duty

For a 2 GWth heat-source interface, recuperator duty is expected to be a major plant-scale thermal duty:

```text
Recuperator duty class: 1-2 GWth
```

The recuperator is a primary plant component, not an accessory.

## 10. Heat Rejection / Bottoming Interface

### 10.1 Final Helium Cooler

Baseline configuration:

```text
Recuperator outlet -> helium cooler -> compressor inlet
```

Target compressor inlet temperature:

```text
300-350 K
```

### 10.2 Optional Steam Bottoming Cycle

A steam generator or industrial heat-recovery stage may be placed between the recuperator and final helium cooler.

Possible uses:

- steam bottoming cycle;
- district heat;
- desalination;
- hydrogen production;
- industrial process heat;
- thermal storage charging.

### 10.3 Preferred Modeling Stack

```text
Reactor outlet
-> turbine inlet manifold
-> two turbine-generator trains
-> turbine exhaust manifold
-> recuperator hot side
-> optional steam generator / process heat exchanger
-> final helium cooler
-> compressor inlet manifold
-> six electric compressor trains
-> recuperator cold side
-> reactor inlet manifold
```

## 11. Brayton Loop Flow Architecture

### 11.1 Primary Flow Path

1. Low-pressure cooled helium enters compressor suction manifold.
2. Four electric compressors raise pressure from about 3.75 MPa to about 7.5 MPa.
3. Compressed helium passes through the recuperator cold side.
4. Preheated helium enters the reactor heat-source interface.
5. The reactor heat-source interface raises helium temperature to the turbine inlet placeholder value.
6. Hot helium expands through two turbine-generator trains.
7. Turbine exhaust enters the recuperator hot side.
8. Remaining heat is rejected or reused.
9. Cooled helium returns to the compressor inlet.

### 11.2 Parallelization

Compressor side:

```text
6 compressor trains total
4 online
2 standby
```

Turbine side:

```text
2 turbine-generator trains
normally both online
each handles about 50% flow
```

Recuperator side:

```text
multiple parallel recuperator banks
isolation-capable
serviceable by module
```

## 12. Control Philosophy

### 12.1 Main Control Variable

Primary plant control is achieved through electric compressor speed and helium mass flow. The compressor package controls core-cooling interface flow, reactor outlet temperature placeholder, turbine inlet mass flow, loop pressure balance, and transient thermal response.

### 12.2 Turbine Control

Turbine-generator trains control:

- generator load;
- grid synchronization;
- turbine inlet valve position;
- bypass flow;
- overspeed protection.

### 12.3 Reactor / Turbomachinery Coupling

The reactor heat source and Brayton loop are thermally coupled but mechanically decoupled. The turbine does not directly drive the compressor. This avoids single-shaft dynamic coupling and gives the control system more authority during abnormal conditions.

Rejected contingency note: direct turbine-compressor drive was explored in `TF-CALC-000024` and rejected for the current path. Any future direct-drive reopening must explicitly replace this decoupling assumption and carry the added shaft-coupling, startup, bypass, overspeed, and trip-control burden.

### 12.4 Emergency Modes

Required modeled modes:

- compressor trip;
- turbine trip;
- generator load rejection;
- reactor shutdown signal interface;
- helium bypass cooling;
- passive decay heat removal interface;
- standby compressor auto-start;
- recuperator bypass;
- turbine bypass to cooler;
- loss of one turbine train;
- loss of one or more compressor trains.

## 13. First-Pass Simulation Values

Use these values as public-safe defaults for MCP/Cursor simulation scaffolding.

```yaml
brayton_loop:
  working_fluid: helium
  reactor_heat_source_type: fast_spectrum_helium_cooled_placeholder
  thermal_power_mwth: 2000

  pressure:
    average_mpa: 5.0
    low_side_mpa: 3.75
    high_side_mpa: 7.5
    pressure_ratio: 2.0

  temperature:
    compressor_inlet_k: 325
    compressor_discharge_k: 500
    reactor_inlet_k: 900
    turbine_inlet_k: 1600
    turbine_inlet_stretch_k: 1700
    turbine_exhaust_k: 1250
    recuperator_hot_outlet_k: 800

  reactor_heat_source_interface:
    model_boundary: black_box_external_interface_only
    restricted_detail_excluded: true
    compliance_review_required_for_geometry_or_material_detail: true

  compressors:
    total_count: 6
    running_count: 4
    standby_count: 2
    drive_type: electric_variable_speed
    bearing_type: tilting_pad_fluid_film_per_cassette
    seal_type: hermetic_canned_preferred
    total_electric_load_mwe: 347
    per_running_compressor_mwe: 86.7

  turbines:
    total_count: 2
    generator_coupled: true
    compressor_shaft_coupled: false
    gross_output_per_train_mwe_range: [500, 550]
    nominal_flow_split: 0.5

  recuperator:
    type: compact_high_temperature_helium_to_helium
    effectiveness_nominal: 0.90
    effectiveness_range: [0.85, 0.95]
    pressure_drop_target_fraction_per_side: 0.02
    modular_parallel_banks: true

  heat_rejection:
    final_helium_cooler: true
    compressor_inlet_target_k_range: [300, 350]
    optional_bottoming_cycle: true
    optional_process_heat: true

  control:
    primary_control_method: electric_compressor_speed
    turbine_control: generator_load_and_inlet_valves
    emergency_bypass: required
    recuperator_bypass: required
    standby_compressor_auto_start: required
```

## 14. Design Rationale

1. Use helium for high-temperature closed-cycle stability and inertness.
2. Keep the reactor heat source as a public-safe black box.
3. Use electric compressors to decouple reactor cooling control from turbine shaft dynamics.
4. Use six compressors so one or more failures can be modeled without immediate loss of all flow authority.
5. Use two turbine-generator trains to split machine size and improve serviceability.
6. Use recuperation because turbine exhaust heat is too valuable to discard without recovery.
7. Keep the pressure ratio moderate to protect compressor efficiency and machinery life.
8. Use about 5 MPa average loop pressure, with about 7.5 MPa high side and 3.75 MPa low side.
9. Treat the recuperator as a primary plant component.
10. Preserve multiple bypass paths for startup, shutdown, trip response, and decay-heat-removal interfaces.

## 15. Major Components To Represent In The Digital Model

```text
ReactorHeatSourceInterface
HotOutletManifold
TurbineGeneratorTrainA
TurbineGeneratorTrainB
TurbineBypassValve
HotRecuperatorSide
ColdRecuperatorSide
SteamGeneratorOptional
FinalHeliumCooler
CompressorSuctionManifold
CassetteCompressorTrain1
CassetteCompressorTrain2
CassetteCompressorTrain3
CassetteCompressorTrain4
CassetteCompressorTrain5
CassetteCompressorTrain6
CompressorDischargeManifold
ReactorInletManifold
HeliumInventoryControl
PressureReliefSystem
HeliumPurificationSystem
DecayHeatRemovalInterface
ControlSystem
TripLogic
```

## 16. Non-Goals

This document does not define:

- fuel composition;
- fuel enrichment;
- fuel fabrication;
- isotopic inventory;
- neutronics model;
- control rod design;
- reflector material specification;
- burnup strategy;
- reprocessing chemistry;
- detailed reactor vessel internals;
- safety case;
- licensing basis;
- construction-ready geometry.

Those subjects are outside the public repository boundary or require separate qualified review.

## 17. Summary

The Civilization Engine Brayton loop is a closed helium, recuperated power-conversion system using a black-box fast-reactor heat-source interface. It operates around a 5 MPa average loop pressure, with a nominal 2:1 pressure ratio, high-side pressure near 7.5 MPa, low-side pressure near 3.75 MPa, and turbine inlet placeholder values in the 1,500-1,700 K class.

The compressor package uses six electric compressor trains, with four normally running and two in standby. Turbine power conversion uses two generator-coupled helium turbine trains. A high-effectiveness recuperator recovers turbine exhaust heat and preheats reactor-inlet helium, allowing a conceptual target near 50% thermal-to-electric efficiency.

The architecture favors control authority, redundancy, modularity, and high-temperature thermodynamic efficiency while preserving the project's public-safe boundary.
