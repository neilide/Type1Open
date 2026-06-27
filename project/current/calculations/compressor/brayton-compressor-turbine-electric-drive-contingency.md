# Brayton Compressor Turbine-Driven Contingency

> **Record status: rejected contingency.** Not part of the active or superseded compressor baseline.


Serial: `TF-CALC-000024`
Status: rejected
Source artifacts: `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-SPEC-000006`, `TF-SPEC-000007`, `TF-SPEC-000008`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000005`, `TF-CALC-000010`, `TF-CALC-000012`, `TF-CALC-000013`, `TF-CALC-000015`, `TF-CALC-000019`, `TF-CALC-000022`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Concept](#concept)
- [Baseline](#baseline)
- [Energy-Balance Screen](#energy-balance-screen)
- [Turbine-Electric Variants](#turbine-electric-variants)
- [Direct Turbine-Compressor Variants](#direct-turbine-compressor-variants)
- [Startup And Shutdown Compressor Role](#startup-and-shutdown-compressor-role)
- [Failure Modes](#failure-modes)
- [Pain Score](#pain-score)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report screens turbine-driven compressor contingency architectures for the closed helium Brayton loop.

The first proposed architecture uses a dedicated turbine-generator to feed an electrical compressor power bus. The second directly couples a small turbine to each high-speed compressor train. Small startup compressors establish initial helium circulation and remain available as shutdown or decay-flow support placeholders.

The key correction is that high RPM is good for this compressor family. The lower-speed Option B baseline was selected because commercial high-power electric drives and motors were the gating constraint. If a turbine supplies the compressor work, that electrical constraint changes, so the old compact high-RPM compressor deserved this screen before the concept was rejected.

## Boundary

This is a public-safe balance-of-plant architecture screen. It uses only loop-level mass flow, pressure, temperature, compressor power, turbine-generator output, direct shaft-power placeholders, and qualitative control-risk scores.

It does not define reactor internals, fuel details, neutronics, burnup, criticality, control rod behavior, regulated operating procedures, safety-class decay-heat-removal design, controlled vendor data, build-ready turbine geometry, build-ready compressor geometry, or electrical protection drawings.

Startup and shutdown language in this report is a component-interface placeholder only. It does not approve a nuclear safety function, scram procedure, decay-heat curve, emergency operating procedure, or licensing basis.

## Concept

Turbine-electric concept:

```text
Hot helium manifold
-> dedicated compressor turbine-generator
-> compressor electrical bus
-> high-speed electric compressor drives
-> helium compressor discharge manifold
```

Direct turbine-compressor concept:

```text
Hot helium manifold
-> small compressor-drive turbine
-> direct high-speed shaft
-> compact high-RPM compressor
-> helium compressor discharge manifold
```

Startup and shutdown support concept:

```text
Auxiliary or backup electrical source
-> startup / decay-flow compressor package
-> minimum helium circulation path
```

The startup compressor package must be evaluated as independent of both turbine-driven concepts. After a shutdown or turbine trip, neither the dedicated turbine-generator nor a direct compressor-drive turbine should be assumed available as the power source for flow-support compressors.

## Baseline

| Quantity | Current First-Pass Value |
| --- | ---: |
| Working fluid | `helium` |
| Total loop mass flow | `550 kg/s` |
| Low-side pressure | `3.75 MPa` |
| High-side pressure | `7.50 MPa` |
| Compressor inlet temperature | `325 K` |
| Compressor discharge estimate | `446 K` |
| Turbine inlet basis | `1600 K` |
| Turbine exhaust basis | `1253 K` |
| Current compressor architecture | `6 running + 2 standby` |
| Current selected compressor speed | `6,500 RPM` |
| Current per-running-compressor power | `57.8 MWe` |
| Current total compressor shaft / electric work basis | `347 MWe` |
| Current per-train apparent power basis | `62.1 MVA` |
| Current per-train drive loss placeholder | `1.18 MWth` |
| Current 2-pole output frequency | `108.3 Hz` |

The active commercial-electric compressor baseline remains the lower-speed Option B corridor. The `10,900 RPM` compact compressor remains a mechanically attractive reference case, but turbine-driven compressor drive is rejected for the current path.

## Energy-Balance Screen

A turbine-driven compressor architecture does not remove the compressor work. It changes where the work is generated and which constraint dominates.

| Energy Item | Screened Value |
| --- | ---: |
| Baseline compressor work | `347 MWe` |
| Option B drive losses for six running trains | `7.1 MWth` |
| Compressor-bus electrical load before margin | `354.1 MWe` |
| Generator efficiency placeholder | `0.985` |
| Dedicated turbine shaft power required | `359 MWe` |
| Direct-drive turbine shaft power with mechanical loss placeholder | `358 MWe` |
| Gross turbine work per kg/s from current turbine basis | `1.80 MJ/kg` |
| Hot-flow equivalent at current turbine work basis | `199 kg/s` |
| Share of total loop flow represented by compressor island | `36%` |

Interpretation:

- The compressor power duty remains plant-scale, roughly comparable to one current main turbine-generator train.
- The turbine-electric path mostly reallocates gross turbine output into local compressor power and still has electric motors, drives, and a compressor bus.
- The direct-drive path removes the commercial high-speed motor as the gating item, so high RPM again becomes attractive for compressor diameter, stage count, and flow coefficient.
- Direct drive buys the compressor benefit by creating a new turbine-compressor shaft string with overspeed, surge, trip, starting, seal, and bypass questions.

## Turbine-Electric Variants

| Variant | Running + Standby Compressors | RPM | Compressor Bus Load | Islands | Load Per Island | Turbine Shaft Per Island | Hot Flow Per Island |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Common compressor turbine-generator bus with Option B compressors | `6 + 2` | `6,500` | `354 MWe` | `1` | `354 MWe` | `359 MWe` | `199 kg/s` |
| Three compressor turbine-generator islands with Option B compressors | `6 + 2` | `6,500` | `354 MWe` | `3` | `118 MWe` | `120 MWe` | `66 kg/s` |
| Common compressor turbine-generator bus with compact high-speed compressor fleet | `18 + 2` | `10,900` | `368 MWe` | `1` | `368 MWe` | `374 MWe` | `207 kg/s` |

Variant notes:

- Common compressor turbine-generator bus with Option B compressors: Keeps the current `57.8 MWe`, `6,500 RPM`, `108.3 Hz` public high-power motor corridor. One island trip can remove the whole high-speed compressor fleet unless bus segmentation and backup transfer are added.
- Three compressor turbine-generator islands with Option B compressors: Same motor corridor as Option B; the change is electrical grouping, not compressor physics. Trips are smaller per island, but three hot turbine-generator packages, inlet valves, bypasses, and protections are required.
- Common compressor turbine-generator bus with compact high-speed compressor fleet: Moves each `10,900 RPM` compressor near `19.3 MWe`, the first non-severe public high-speed motor region. Plant complexity rises to about 20 installed compressor trains plus the dedicated turbine-generator island.

A dedicated turbine-electric island does not by itself make a high-power, high-RPM electric motor easier. If the compact `10,900 RPM` compressor remains electrically driven, the public-motor screen still points toward many lower-power compressor trains unless a vendor confirms a higher-power high-speed motor package.

## Direct Turbine-Compressor Variants

Direct drive is the architecture that actually changes the high-RPM compressor decision. It removes the large high-frequency motor and drive from the compressor shaft, so the compact `10,900 RPM`, `0.70 m`, `10` stage reference case can be screened on turbomachinery and control grounds instead of commercial motor availability.

| Variant | Running + Standby Compressors | RPM | Tip Diameter | Stages | Flow Coeff. | Power Per String | Torque Per String | Hot Flow Per String |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Four compact direct turbine-compressor modules | `4 + 2` | `10,900` | `0.70 m` | `10` | `0.28` | `89.4 MWe` | `75.9 kN-m` | `49.6 kg/s` |
| Six compact direct turbine-compressor modules | `6 + 2` | `10,900` | `0.70 m` | `10` | `0.19` | `59.6 MWe` | `50.6 kN-m` | `33.1 kg/s` |

Direct-drive notes:

- Four compact direct turbine-compressor modules: Restores the compact `0.70 m`, `10` stage, high-flow-coefficient compressor reference because the commercial high-speed motor limit is removed. Largest per-module turbine-compressor string; severe shaft dynamics, overspeed, bypass, and startup clutch or helper-drive questions.
- Six compact direct turbine-compressor modules: Keeps the high-RPM compact compressor while reducing each turbine-compressor module from about `87 MWe` to about `58 MWe`. More modules and valves than the four-running case, but smaller shafts and less trip severity per module.

Direct drive is explored and rejected for the current path. It fixes the commercial high-speed motor constraint, but it replaces that constraint with turbine-compressor map matching, rotor dynamics, starting method, bypass duty, trip transient, overspeed, anti-surge, and shaft-seal boundary risks that are too large for the current baseline.

## Startup And Shutdown Compressor Role

The most immediately separable part of the proposal is the limited startup / shutdown compressor package. That package should be carried as a separate low-flow interface, not as proof that a full turbine-driven compressor architecture is preferred.

The table below uses the current full-pressure-ratio compressor work as a conservative scaling placeholder. Real startup and shutdown flow may use different pressure ratio, bypass, inventory, and heat-rejection states; those are not approved in this pass.

| Minimum Flow Placeholder | Helium Flow | Power At Full PR Work Scaling | If Split Across Two Compressors |
| ---: | ---: | ---: | ---: |
| `5%` | `27.5 kg/s` | `17.4 MWe` | `8.7 MWe each` |
| `10%` | `55.0 kg/s` | `34.7 MWe` | `17.4 MWe each` |
| `15%` | `82.5 kg/s` | `52.0 MWe` | `26.0 MWe each` |

Startup / shutdown design rules for later work:

- Power the startup / decay-flow compressors from auxiliary, backup, or independently qualified electrical sources, not from the dedicated compressor turbine-generator that may be unavailable after a trip.
- Treat the package as minimum-flow support until a shutdown thermal model defines a reviewed flow target.
- Keep anti-surge and bypass paths available during startup, transfer to main compressors, trip, and controlled rundown.
- Do not encode scram setpoints, reactor internal response, decay-heat curves, or emergency operating procedures in public artifacts.

## Failure Modes

| Failure Or Transition | Required Public-Safe Placeholder Behavior | Architecture Implication |
| --- | --- | --- |
| Startup before hot turbine permissive | Startup compressors establish generic minimum loop flow. | Main high-speed compressors cannot depend on the compressor turbine before sufficient thermal source conditions exist. |
| Transfer to high-speed compressor bus | Ramp high-speed compressors along protected map path while startup compressors unload or remain in hot standby. | Needs compressor map, anti-surge, and bus synchronization placeholder. |
| Compressor turbine trip | Open turbine bypass / unload compressor bus / transfer to auxiliary flow support where available. | Common-bus island is a large single disturbance. |
| Generator load rejection | Protect compressor bus, turbine overspeed, and high-speed compressor drives. | Requires generator protection and turbine bypass model before selection. |
| Direct turbine-compressor trip | Close or bypass turbine drive flow and protect compressor from surge during torque loss. | Requires matched turbine-compressor coastdown and anti-surge model. |
| Direct turbine-compressor overspeed | Trip turbine drive flow and open bypass through a reviewed overspeed placeholder. | Overspeed risk moves from motor-drive protection into hot turbine shaft protection. |
| Direct turbine-compressor startup | Use startup compressors and a reviewed helper-drive, clutch, or bypass sequence placeholder. | A direct shaft cannot self-start full-loop flow without a separate start path. |
| Compressor bus fault | Segment, isolate, or trip affected compressor groups. | Modular islands improve containment but multiply equipment. |
| Reactor shutdown signal interface | Do not assume hot-side turbine power remains available. | Startup / decay-flow compressor source must be independent. |
| Startup compressor failure | Carry redundant train and degraded-flow state placeholders. | Needs a later minimum-flow and heat-rejection requirement. |

## Pain Score

Pain scores are qualitative first-pass values from `1` low pain to `5` severe pain. They are not a validated optimizer.

| Architecture | Electrical Drive | Compressor Aero | Train Count | Turbine Coupling | Startup / Shutdown | Validation Scope | Total | Decision Note |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Current Option B electric baseline | `2` | `3` | `2` | `1` | `3` | `3` | `14` | Remain selected; still needs vendor drive and revised mean-line work. |
| Turbine-electric common bus, Option B compressors | `2` | `3` | `3` | `5` | `4` | `5` | `22` | Does not reduce compressor work and adds common turbine-generator trip coupling. |
| Turbine-electric modular islands, Option B compressors | `2` | `3` | `4` | `4` | `4` | `5` | `22` | Fault containment improves, but hot-side turbine-generator count and validation grow. |
| Turbine-electric high-speed compact compressor fleet | `5` | `5` | `5` | `4` | `4` | `5` | `28` | Only needed if high-speed compression remains electric-motor driven. |
| Direct turbine-compressor, compact high-RPM modules | `1` | `1` | `2` | `4` | `4` | `5` | `17` | Explored and rejected for current path; compressor benefit does not offset shaft-coupling, trip, startup, and bypass burden. |
| Startup / decay-flow compressors as limited add-on | `2` | `2` | `2` | `1` | `2` | `3` | `12` | Promising as a follow-on placeholder if powered independently of the hot turbine island. |

## Finding

Mark the turbine-driven compressor concept as explored and rejected for the current path.

Reasons:

- The full compressor work remains about `347 MWe`; with current drive-loss placeholders, a dedicated compressor bus still needs about `354 MWe` before margin.
- A dedicated compressor turbine-generator screens near `360 MWe` of turbine shaft power, roughly `200 kg/s` of hot-flow work equivalent under the current turbine basis.
- The turbine-electric island does not solve the public high-speed motor limit by itself. If the compressor shaft remains electric, the `10,900 RPM` compact compressor still needs many low-power trains or a vendor-confirmed high-speed/high-power motor.
- The architecture adds a new large hot-side turbine-generator trip, overspeed, bypass, generator protection, and compressor-bus fault surface.
- Startup and shutdown flow support is useful, but it should be independent of the hot-side compressor turbine because that turbine may not be available after shutdown or trip.

Direct turbine-compressor drive was the only turbine-driven variant that materially changed the high-RPM compressor conclusion, but it is also rejected for the current path:

- High RPM remains preferred for compact axial compressor geometry when the commercial high-speed motor limit is removed.
- The compact `10,900 RPM`, `0.70 m`, `10` stage compressor remains a useful mechanical reference, but not an active turbine-driven contingency.
- A `6 running + 2 standby` direct-drive compact module set reduces each turbine-compressor string to about `60 MWe` shaft class, but still adds too much shaft-coupling, hot-turbine trip, startup, bypass, overspeed, and anti-surge burden.
- Direct drive should not replace or compete with the baseline unless a future study provides a new reason that overcomes those integration risks.

Recommended disposition:

```text
Keep the current Option B commercial-electric compressor baseline selected.
Mark turbine-electric compressor drive as explored and rejected.
Mark direct turbine-compressor drive as explored and rejected for the current path.
Advance the startup / decay-flow compressor package as a separate follow-on placeholder.
Do not run additional turbine-driven compressor follow-on work unless a new cycle or controls reason is identified.
```

## Required Follow-On Work

- Continue vendor feasibility review for the current `57.8 MWe`, `6,500 RPM`, `108.3 Hz` compressor drive package.
- Do not add direct-drive turbine-compressor follow-on calculations unless a new cycle or controls reason justifies reopening the rejected concept.
- If the concept is ever reopened, model turbine-compressor shaft matching, rotor dynamics, startup helper-drive or clutch concept, turbine bypass duty, compressor anti-surge response, and trip/coastdown behavior before changing the baseline.
- Add a startup / shutdown minimum-flow compressor placeholder after the Brayton loop control model defines public-safe flow states.
- If turbine-electric drive is revisited, model turbine bypass duty, generator load rejection, bus segmentation, compressor anti-surge response, and transfer to auxiliary flow support.
- Do not update the active Brayton loop baseline until a turbine-driven option has a reviewed cycle model and trip-transient placeholder.
- Replace constant-property and qualitative screens with reviewed engineering models before any design approval claim.
