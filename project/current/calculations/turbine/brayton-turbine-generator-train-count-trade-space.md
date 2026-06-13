# Brayton Turbine-Generator Train Count Trade-Space

Serial: `TF-CALC-000011`
Status: ready-for-review
Source artifacts: `TF-SPEC-000006`, `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-SPEC-000007`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Source Basis](#source-basis)
- [Current Two-Train Baseline](#current-two-train-baseline)
- [Evaluation Method](#evaluation-method)
- [Train Count Cases](#train-count-cases)
- [Whole-Plant Change Limit Evaluation](#whole-plant-change-limit-evaluation)
- [Failure And Reliability Evaluation](#failure-and-reliability-evaluation)
- [Physical Turbine Challenges](#physical-turbine-challenges)
- [Plant Integration Challenges](#plant-integration-challenges)
- [Pain Score Summary](#pain-score-summary)
- [Recommendation](#recommendation)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report evaluates how many turbine-generator trains the Civilization Engine `2 GWth` closed helium Brayton loop should use for electricity generation, with the train count treated as a whole-plant architecture decision rather than a turbine-only sizing choice.

The current Brayton loop specification uses two turbine-generator trains as the first-pass baseline. This report tests that baseline against one, three, four, and six-train alternatives, with emphasis on total change limitations across the Brayton loop: turbine machinery, hot helium manifolds, recuperator matching, compressor coordination, bypass duty, generator and switchgear integration, controls, maintenance states, validation burden, and common-cause failure exposure.

This report is a public-safe conceptual trade-space. It is not a build-ready turbine design, generator design, blade design, rotor design, pressure-boundary design, vendor selection, safety case, licensing basis, or operating procedure.

## Boundary

The turbine-generator train is treated as balance-of-plant power-conversion equipment coupled to a black-box reactor heat-source interface.

This report may discuss:

- helium mass-flow sharing;
- gross electric output sharing;
- high-level turbine-generator count;
- public-safe reliability consequences;
- conceptual maintenance and isolation needs;
- conceptual physical challenges for large high-temperature helium turbomachinery;
- whole-plant consequences of changing turbine-generator train count, including manifolds, valves, recuperator interfaces, heat rejection, compressor control, electrical integration, and validation scope.

This report must not define restricted reactor internals, fuel details, neutronics, control rod behavior, burnup, criticality, safeguards-sensitive details, regulated operating procedures, or security-sensitive facility layouts.

## Source Basis

Fixed first-pass Brayton loop values:

| Quantity | Value |
| --- | ---: |
| Heat-source interface | `2 GWth` |
| Working fluid | `helium` |
| Turbine inlet pressure | `7.5 MPa` |
| Turbine exhaust pressure | `3.75 MPa` |
| Turbine pressure ratio placeholder | `2.0` |
| Initial turbine inlet temperature | `1,500-1,600 K` |
| Stretch turbine inlet temperature | `1,700 K` |
| Turbine exhaust temperature | `950-1,100 K` |
| Loop helium mass flow from compressor calculation | `550 kg/s` |
| Gross generator output target | `1.0-1.1 GWe` |
| Net electric output target | `0.95-1.0 GWe` |
| Compressor package | `6 installed`, `4 running`, `2 standby` |
| Compressor shaft/electric load from current calculation basis | `347 MWe` |

The current compressor calculation basis supersedes the older broad compressor-load placeholder for train-count analysis because it closes the first-pass mass flow around the `2 GWth` heat-addition interface.

## Current Two-Train Baseline

The current Brayton loop specification states:

```text
Total turbine-generator trains: 2
Nominal turbine split: 50% / 50%
Gross output per train: 500-550 MWe
Thermal share per train: about 1 GWth equivalent helium flow
```

The baseline is strong because it avoids one extremely large `~1 GWe` helium turbine while keeping the hot helium ducting, generator count, synchronizing equipment, protection systems, isolation valves, and maintenance envelope relatively simple.

The baseline is not true generation redundancy. Both turbine-generator trains are normally online. A trip of one train removes about half of gross turbine capacity and creates a severe turbine-bypass, generator-load, recuperator-flow, and compressor-control transient.

## Evaluation Method

Each train-count case is evaluated as an all-online architecture. Standby turbine-generator trains are not selected in this pass because a hot standby high-temperature helium turbine would require thermal conditioning, seals, bearings, generator equipment, protection systems, isolation valves, turning gear, and readiness testing while producing little normal power. Turbines are better treated as normally online generation modules unless a later availability model proves that a spare train is worth the capital and hot-standby burden.

Pain scores are qualitative first-pass scores:

| Score | Meaning |
| ---: | --- |
| `1` | Low pain for this conceptual phase |
| `2` | Manageable pain |
| `3` | Moderate design attention required |
| `4` | High pain and likely a major design driver |
| `5` | Severe pain or unattractive without a strong reason |

Scored dimensions:

- single-machine physical scale;
- one-train trip severity;
- reliability and graceful degradation;
- hot helium manifold and valve complexity;
- generator, switchgear, and grid-interface complexity;
- controls and transient complexity;
- maintenance and outage flexibility;
- whole-plant change burden;
- common-cause exposure and lifecycle burden.

The scores are a decision aid, not a validated optimizer. The preferred case should not simply be the count with the easiest turbine machines; it should be the count that improves trip response and maintainability without pushing the rest of the plant past reasonable conceptual change limits.

## Train Count Cases

Equal-share all-online cases:

| Turbine-Generator Trains | Thermal Share Per Train | Gross Output Per Train | Helium Flow Per Train | Capacity Remaining After One Train Trip | Immediate Lost Gross Capacity |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `1` | `2,000 MWth` | `1,000-1,100 MWe` | `550 kg/s` | `0%` | `100%` |
| `2` | `1,000 MWth` | `500-550 MWe` | `275 kg/s` | `50%` | `50%` |
| `3` | `667 MWth` | `333-367 MWe` | `183 kg/s` | `67%` | `33%` |
| `4` | `500 MWth` | `250-275 MWe` | `138 kg/s` | `75%` | `25%` |
| `6` | `333 MWth` | `167-183 MWe` | `91.7 kg/s` | `83%` | `17%` |

Interpretation:

- A single train is a poor fit because the machine is too large and the plant has no turbine-side graceful degradation.
- Two trains are the compact baseline and keep plant complexity controlled, but a one-train trip is still a major plant event.
- Three trains reduce per-machine size materially and reduce the one-train trip from a `50%` event to a `33%` event without doubling the hot-end equipment count.
- Four trains improve trip consequence further, but the plant begins to look manifold-dominated.
- Six trains make individual machines comfortable, but the number of hot isolation valves, generator packages, protection zones, controls, spares, inspections, and maintenance interfaces becomes a major burden.

## Whole-Plant Change Limit Evaluation

Changing turbine-generator train count changes the whole Brayton loop. The limiting question is not only whether each turbine is easier to build, but whether the total plant can absorb the added branches, valves, control states, protection zones, and validation cases.

### Change Drivers

| Plant Area | What Changes When Train Count Increases | Limitation Created |
| --- | --- | --- |
| Hot inlet manifold | More high-temperature branch ducts, isolation valves, supports, thermal expansion joints, instrumentation, and balancing features. | High-temperature ducting and valve count can become the dominant plant design problem. |
| Turbine exhaust manifold | More exhaust branches feeding the recuperator hot side. | Flow maldistribution and pressure oscillation risks increase after trips and during part load. |
| Recuperator interface | Turbine exhaust flow becomes more segmented and state-dependent. | Recuperator effectiveness and pressure drop must be checked across more operating states. |
| Final heat rejection | Turbine trip and bypass events change thermal duty distribution. | Cooler and optional bottoming interfaces need more transient cases. |
| Compressor package | Electric compressors remain the main flow-control authority. | Compressor speed schedules, surge margin, and bypass coordination must be matched to more turbine train states. |
| Turbine bypass | Bypass capacity and valve sequencing must cover smaller but more numerous trip paths. | More valves reduce trip step size but increase protection and failure-mode count. |
| Electrical plant | Per-generator rating falls, but generator packages, breakers, transformers, protection zones, and synchronization points increase. | Electrical complexity rises even as individual generator size becomes easier. |
| Controls and simulation | More train combinations exist for startup, shutdown, part load, trip, maintenance, and degraded operation. | Validation burden grows faster than turbine count. |
| Maintenance | Smaller machines are easier to isolate and service. | More seals, bearings, valves, inspections, spares, and lockout states must be managed. |
| Common-cause exposure | Shared headers, controls, protection logic, and grid events can still trip multiple trains. | Added trains do not solve shared-system failures unless the shared dependencies are separated or protected. |

### Architecture Change Comparison

| Train Count | Whole-Plant Change From Current `2` Train Baseline | Change-Limit Interpretation |
| ---: | --- | --- |
| `1` | Simplifies train count but requires one very large turbine-generator and creates total generation loss on one trip. | Not acceptable as a reliability-oriented plant architecture. |
| `2` | No train-count change; simplest current branch, valve, generator, and controls basis. | Lowest change burden, but high one-train trip consequence remains. |
| `3` | Adds one turbine-generator train, one hot inlet branch, one exhaust branch, one generator package, and one additional train state family. | Best balance: meaningful trip reduction with a contained whole-plant change. |
| `4` | Doubles turbine branch count versus the baseline. | Graceful degradation improves, but manifold, valve, protection, and validation burden become high. |
| `6` | Trip step size becomes small, but the plant becomes a many-branch hot-helium and electrical-integration system. | Not preferred unless packaging, vendor, transport, or maintainability constraints force high modularity. |

### Total Change Limit Finding

The first acceptable change limit appears at `3` trains. It reduces the one-train loss from `50%` to `33%` while adding only one extra turbine-generator path. The `4` and `6` train cases continue reducing trip size, but the added whole-plant burden grows faster than the reliability benefit in this first-pass analysis.

## Failure And Reliability Evaluation

### Capacity Sharing Versus Redundancy

Equal all-online train counts improve graceful degradation by reducing the size of each loss-of-train event. They do not automatically improve expected energy availability if every train has similar independent forced-outage probability. In a simple equal-share model, expected unavailable generation fraction remains tied to the per-train unavailability; the benefit of more trains is that outages arrive in smaller steps.

The major reliability questions are therefore:

- Can the loop safely absorb the sudden loss of one turbine train?
- Can the remaining turbine trains and bypass paths keep helium flow, pressure, temperature, recuperator duty, and heat rejection inside conceptual limits?
- Does the added equipment count create more failure initiators than it removes?
- Are common-cause failures in the hot inlet manifold, exhaust manifold, bypass header, generator protection, and control system dominating the train-count benefit?

### One-Train Trip Consequence

| Train Count | Trip Consequence | Reliability Interpretation |
| ---: | --- | --- |
| `1` | Full turbine generation loss; all hot flow must bypass or the heat source must be rapidly unloaded by external systems. | Unattractive single point of failure. |
| `2` | Half turbine capacity lost; severe load rejection and flow redistribution event. | Better than one train, but not gentle. |
| `3` | One-third turbine capacity lost; two-thirds remains online. | Best first challenger because the transient is smaller without excessive hardware count. |
| `4` | One-quarter turbine capacity lost; three-quarters remains online. | Strong degradation behavior, but added hardware creates its own reliability burden. |
| `6` | One-sixth turbine capacity lost. | Excellent step size, but many more trip initiators, valves, sensors, generator interfaces, and maintenance states. |

### Common Failure Modes

Train count does not solve these common-cause risks:

- hot inlet manifold isolation failure;
- exhaust manifold pressure imbalance;
- turbine bypass valve failure or undersized bypass capacity;
- generator load rejection shared protection issue;
- common lube, seal, bearing support, or cooling support dependency;
- helium inventory upset;
- control-system fault that commands multiple train trips;
- recuperator flow maldistribution after a turbine trip;
- grid event causing simultaneous generator trips;
- overspeed protection common design weakness;
- inspection or maintenance access constraint affecting multiple trains.

The turbine count decision should therefore favor architectures that reduce single-event severity without multiplying common-cause interfaces too aggressively.

## Physical Turbine Challenges

High-temperature closed helium turbines are physically difficult even at the conceptual level.

### Temperature And Materials

The `1,500-1,700 K` turbine inlet placeholder is a major driver for turbine blade, vane, disk, casing, seal, bearing-isolation, and inspection assumptions. More trains reduce mass flow and power per machine, but they do not reduce turbine inlet temperature. Count selection helps machine size, not material temperature.

Important unresolved items:

- blade and vane material placeholder;
- disk and shaft temperature management;
- cooling-flow concept, if any;
- thermal-barrier coating concept, if any;
- creep, fatigue, oxidation, and helium compatibility;
- inspection interval and replaceable hot-section module strategy.

### Rotor And Overspeed

Turbine-generator trains contain large rotating stored energy. Smaller trains reduce per-rotor energy, generator torque, casing containment burden, and lift/maintenance mass. However, more trains increase the number of overspeed protection systems, trip valves, turning gear systems, bearing systems, and generator couplings.

The `3` train case is attractive because it cuts per-train power by about one third compared with the two-train baseline while adding only one additional turbine-generator package.

### Bearings, Seals, And Helium Leakage

Helium leakage and seal behavior remain major unresolved turbine risks. More trains increase:

- shaft-end or hermetic boundary interfaces;
- seal gas and buffer systems;
- leakage monitoring points;
- bearing support equipment;
- touchdown or emergency bearing interfaces;
- maintenance leak-test scope.

This penalizes the `4` and `6` train cases even though each machine is smaller.

### Hot Ducting And Manifolds

Each additional turbine train requires hot inlet ducting, exhaust ducting, isolation valves, thermal expansion allowances, supports, instrumentation, bypass coordination, and access envelope. At `1,500-1,700 K`, ducting and valve count are not minor details. A many-train architecture may become a hot-manifold project more than a turbine project.

## Plant Integration Challenges

### Controls

The existing Brayton architecture uses electric compressor speed as the main control authority, while turbine-generator trains control generator load, inlet valves, bypass flow, synchronization, and overspeed protection.

More turbines improve part-load granularity but increase:

- train load-sharing logic;
- synchronization events;
- trip sequencing cases;
- bypass valve coordination;
- pressure oscillation and flow maldistribution risks;
- protection-system states;
- operator and simulator state space.

### Recuperator And Heat Rejection Matching

The recuperator receives turbine exhaust. A turbine trip changes exhaust flow, temperature distribution, and pressure balance. A smaller train trip is easier for the recuperator and downstream heat rejection system to absorb. This is a major advantage of `3` and `4` train cases over `2`.

### Electrical Integration

More generator trains reduce per-generator rating but increase generator protection, breakers, transformers, synchronization equipment, switchgear bays, auxiliaries, maintenance isolation points, and grid-code interactions.

The two-train baseline is electrically simple but creates very large unit trips. The three-train case reduces unit-trip size from `500-550 MWe` to `333-367 MWe`, which is a meaningful grid and plant transient improvement. Four or six trains continue that improvement but add rapidly increasing electrical balance-of-plant complexity.

### Maintenance

Maintenance improves when individual machines are smaller and can be isolated. It worsens when there are too many hot valves, seals, bearings, generators, and inspection scopes.

The `3` train case is the first point where a turbine outage can leave a majority of gross generation online without the plant depending on one remaining turbine train. The `4` train case improves this further, but at a high equipment-count price.

## Pain Score Summary

| Train Count | Machine Scale | Trip Severity | Reliability / Degradation | Manifolds / Valves | Generator / Electrical | Controls / Validation | Maintenance | Whole-Plant Change Burden | Common-Cause / Lifecycle | Total Pain |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1` | `5` | `5` | `5` | `1` | `2` | `2` | `5` | `4` | `4` | `33` |
| `2` | `4` | `4` | `3` | `2` | `3` | `3` | `3` | `1` | `3` | `26` |
| `3` | `3` | `3` | `2` | `3` | `3` | `3` | `2` | `2` | `3` | `24` |
| `4` | `2` | `2` | `2` | `4` | `4` | `4` | `3` | `4` | `4` | `29` |
| `6` | `1` | `1` | `2` | `5` | `5` | `5` | `4` | `5` | `5` | `33` |

Trade finding:

```text
Lowest first-pass total-change pain score: 3 turbine-generator trains
Current baseline: 2 turbine-generator trains
Best graceful-degradation alternate: 4 turbine-generator trains
High-count modular case: not preferred without a packaging or vendor constraint
```

## Recommendation

Use `3` normally online turbine-generator trains as the preferred next whole-plant architecture candidate for the `2 GWth` Brayton loop, while retaining the existing `2` train architecture as the compact baseline until a total change-limit check is complete.

The recommendation is not based only on easier turbine hardware. It is based on the smallest plant-wide change that materially improves the limiting failure case. Three trains reduce the single-train trip from `50%` gross generation loss to `33%` while keeping the added hot ducting, recuperator matching, compressor coordination, bypass duty, generator equipment, controls, maintenance states, and validation burden to one additional turbine-generator path.

Recommended next candidate:

| Field | Recommended Next Candidate |
| --- | ---: |
| Turbine-generator train count | `3` |
| Operating mode | `3 normally online` |
| Nominal flow split | `33% / 33% / 33%` |
| Thermal share per train | `~667 MWth` |
| Helium flow per train | `~183 kg/s` |
| Gross output per train | `333-367 MWe` |
| Capacity remaining after one train trip | `~67%` before any overload or dispatch response |

Reasons:

- It materially reduces turbine-generator machine size compared with the two-train baseline.
- It changes a one-train trip from a `50%` generation event to a `33%` event.
- It leaves two machines online after a single train trip, rather than relying on one remaining turbine train.
- It is the first train count that improves graceful degradation without doubling the baseline branch count.
- It contains the total plant change to one added hot inlet path, one exhaust path, one generator package, one protection zone, and one extra train-state family.
- It avoids the large hot-manifold, valve, controls, validation, generator, and maintenance growth of the `4` and `6` train cases.
- It is still simple enough to model in the current public-safe Brayton loop architecture.

Do not replace the Brayton loop baseline solely from this report. The next design pass should compare `2` and `3` trains as total plant architectures, including cycle and trip transients, bypass sizing placeholders, recuperator response, compressor-control schedules, generator package screens, hot manifold concepts, maintenance states, and validation scope. If those whole-system checks do not expose a hard blocker, the turbine side should move from the current `2` train baseline toward a `3` train preferred architecture.

## Required Follow-On Work

`TF-CALC-000014` starts the turbine-generator package first-pass sizing with a `3600 RPM`, `9` stage axial turbine placeholder for the `3` train architecture. The remaining follow-on work below is still required before the active Brayton loop specification changes from the current `2` train baseline.

Required before changing the active Brayton loop specification:

- turbine-generator package first-pass sizing for the `2` train comparison case;
- high-level turbine map placeholder;
- one-train trip transient placeholder for `2`, `3`, and `4` train cases;
- bypass valve duty placeholder;
- whole-loop flow redistribution and pressure-balance placeholder;
- compressor speed / surge-margin response for a turbine trip;
- recuperator hot-side maldistribution and pressure-drop placeholder;
- heat-rejection and optional bottoming-interface transient duty placeholder;
- hot inlet and exhaust manifold layout placeholder;
- generator voltage, current, transformer, breaker, and grid-trip sizing placeholder;
- rotor stored-energy and overspeed placeholder;
- high-temperature material and cooling boundary note;
- maintainability and isolation sequence concept;
- cycle efficiency update with the selected turbine count.

Open items:

- Select the active turbine-generator train count after transient and integration checks.
- Decide whether the two-train baseline remains acceptable for compactness or should be superseded by a three-train architecture.
- Define whether any turbine train can tolerate short-term overload after a trip, or whether remaining capacity is strictly nameplate-limited.
- Define the maximum acceptable whole-plant change burden before adding more turbine-generator trains.
- Define turbine-generator train physical envelope only after public-safe turbine package screening exists.
