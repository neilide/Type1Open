# Brayton Ejector Recuperator Screening

> **Record status: rejected contingency.** Not part of the active or superseded compressor baseline.


Serial: `TF-CALC-000023`
Status: rejected
Source artifacts: `TF-SPEC-000003`, `TF-SPEC-000004`, `TF-SPEC-000006`, `TF-SPEC-000007`, `TF-CALC-000001`, `TF-CALC-000002`, `TF-CALC-000015`
Disposition: rejected as a primary Brayton loop compressor / recuperator replacement; retained only as a small side-stream or transient-control footnote.

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Disposition](#disposition)
- [Concept](#concept)
- [Baseline](#baseline)
- [Equations](#equations)
- [Hot Motive Compressor Sweep](#hot-motive-compressor-sweep)
- [Motive Fraction](#motive-fraction)
- [Alternate Recuperator-Only Interpretation](#alternate-recuperator-only-interpretation)
- [Pain Score](#pain-score)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report screens a proposed hot-gas ejector / recuperator concept for the closed helium Brayton loop.

The concept asks whether hot turbine exhaust helium can be recompressed as a motive stream, injected through an ejector, entrain colder helium, preheat it by direct mixing, and reduce the count or electrical drive burden of the main inlet compressor package.

The goal is not to design an ejector. The goal is to decide whether the concept is promising enough to displace the current cold electric compressor plus high-temperature recuperator architecture.

## Boundary

This is a public-safe balance-of-plant calculation. It uses only loop-level pressures, temperatures, mass flows, ideal-gas helium properties, and qualitative component pain scores.

It does not define reactor internals, fuel details, neutronics, burnup, criticality, controlled vendor data, build-ready compressor geometry, build-ready ejector geometry, operational procedures, or safety-class design information.

## Disposition

This concept is marked `rejected` for the main Brayton loop compressor / recuperator architecture.

The rejection applies to full-loop or primary-duty use. A future controls study may still cite this artifact if it wants to evaluate a small side-stream ejector for startup warmup, anti-surge recycle, trim, or transient thermal management.

## Concept

The screened concept is:

```text
Turbine exhaust at about 3.75 MPa and 1253 K
-> hot motive compressor
-> ejector motive nozzle
-> direct mixing with colder low-side helium
-> diffuser toward reactor-inlet pressure and temperature
```

Two interpretations are checked:

- Primary ejector compressor / preheater: cold suction helium enters the ejector near `325 K` and `3.75 MPa`; the ejector is expected to both compress and preheat the mixed stream toward `7.5 MPa` and `900 K`.
- Recuperator-only replacement: the normal cold compressors remain, and direct hot-gas mixing replaces the helium-to-helium recuperator after cold compression.

## Baseline

| Quantity | Value |
| --- | ---: |
| Working fluid | `helium` |
| Total loop mass flow | `550 kg/s` |
| Low-side pressure | `3.75 MPa` |
| High-side / reactor-inlet pressure | `7.50 MPa` |
| Cold compressor inlet | `325 K` |
| Cold compressor discharge estimate | `446 K` |
| Reactor inlet target | `900 K` |
| Turbine inlet basis | `1600 K` |
| Turbine exhaust basis | `1253 K` |
| Baseline cold compressor specific work | `0.630 MJ/kg` |
| Baseline total compressor power | `347 MWe` |
| Current component-spec compressor count | `6 running trains` |
| Baseline recuperator duty to reach 900 K | `1297 MWth` |
| Baseline recuperator hot-side outlet if cold side reaches 900 K | `799 K` |
| Effective recuperator fraction for 900 K target | `56%` |

The baseline recuperator is thermally severe in plant-scale hardware terms: it moves about `1.3 GWth` between two helium streams, with the hot side entering near `1250 K`. The ejector concept is worth screening because it attacks that hardware burden directly.

## Equations

```text
T2s = T1 * PR^((gamma - 1) / gamma)
T2 = T1 + (T2s - T1) / eta_c
w_c = cp * (T2 - T1)
f_motive = (T_mixed - T_cold) / (T_hot_motive - T_cold)
P_hot = mdot_total * f_motive * w_hot
```

Assumptions:

| Assumption | Value |
| --- | ---: |
| Helium `gamma` | `1.66` |
| Helium `cp` | `5193 J/kg-K` |
| Helium `R` | `2077 J/kg-K` |
| Compressor isentropic efficiency | `0.85` |
| Ejector pressure recovery | `not credited` in the power table |
| Mixer heat loss | `0` in the energy balance |
| Direct-mixing pressure loss | `not modeled`; carried as risk |

No ejector efficiency credit is taken. Real ejector losses would make the primary-ejector cases worse than this screening table.

## Hot Motive Compressor Sweep

The hot motive compressor starts from turbine exhaust rather than from cooled compressor-inlet helium. For the same pressure ratio, that makes compressor work scale roughly with inlet absolute temperature.

| Motive PR | Motive Discharge Pressure | Hot Compressor Discharge | Hot Specific Work | Pressure Note |
| ---: | ---: | ---: | ---: | --- |
| `2` | `7.50 MPa` | `1721 K` | `2.429 MJ/kg` | No motive pressure margin after losses. |
| `3` | `11.25 MPa` | `2060 K` | `4.193 MJ/kg` | Has pressure head, but hot machine is severe. |
| `4` | `15.00 MPa` | `2337 K` | `5.629 MJ/kg` | More pressure head, worse hot-compressor penalty. |

The `PR = 2` case already heats the motive stream above the nominal turbine inlet temperature and has no pressure margin to entrain, mix, and diffuse to `7.5 MPa` after losses. The `PR = 3` and `PR = 4` cases add pressure head but push the hot compressor discharge temperature into an even more severe range.

## Motive Fraction

For the primary-ejector interpretation, the cold suction stream is assumed to enter at the current compressor-inlet temperature, `325 K`. The table asks how much hot motive flow is needed to direct-mix the final reactor-inlet stream to `900 K`.

| Motive PR | Motive Fraction | Hot Motive Flow | Cold Suction Flow | Suction / Motive | Hot Compressor Power | Delta Vs Baseline |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `2` | `41%` | `227 kg/s` | `323 kg/s` | `1.43` | `550 MWe` | `+204 MWe` |
| `3` | `33%` | `182 kg/s` | `368 kg/s` | `2.02` | `764 MWe` | `+418 MWe` |
| `4` | `29%` | `157 kg/s` | `393 kg/s` | `2.50` | `885 MWe` | `+538 MWe` |

This is the central result. Even before ejector losses, the hot motive compressor alone is worse than the entire baseline compressor package. The concept saves the recuperator core, but it buys that by spending more electric compressor work in a much hotter machine.

## Alternate Recuperator-Only Interpretation

If the ordinary cold compressors remain and the ejector only replaces the recuperator with direct hot-gas mixing after cold compression, the result is also unfavorable.

| Motive PR | Motive Fraction After Cold Compression | Hot Motive Power | Remaining Cold Compression Power | Total Compressor Power | Delta Vs Baseline |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `2` | `36%` | `476 MWe` | `223 MWe` | `699 MWe` | `+352 MWe` |
| `3` | `28%` | `649 MWe` | `249 MWe` | `898 MWe` | `+551 MWe` |
| `4` | `24%` | `743 MWe` | `263 MWe` | `1007 MWe` | `+660 MWe` |

That version keeps most of the cold compressor hardware and adds a new hot compressor train. It removes recuperator surface area but increases electrical drive load and creates a direct-mixing control problem.

## Pain Score

Pain scores are qualitative first-pass values from `1` low pain to `5` severe pain. They are not a validated optimizer.

| Architecture | Compressor Count | Electrical Drive | Recuperator Hardware | Hot Compressor | Ejector / Controls | Cycle Risk | Total | Decision Note |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Baseline cold compression plus recuperator | `2` | `3` | `5` | `1` | `1` | `2` | `14` | Large recuperator is the dominant hardware penalty, but the thermodynamic architecture is clean. |
| Ejector primary, motive PR `2` | `2` | `5` | `2` | `5` | `5` | `5` | `24` | Rejected as primary ejector because motive pressure only equals the target discharge pressure before losses. |
| Ejector primary, motive PR `3` | `2` | `5` | `2` | `5` | `4` | `5` | `23` | Retain only as a possible small trim or startup concept; primary duty is too expensive. |
| Ejector primary, motive PR `4` | `2` | `5` | `2` | `5` | `4` | `5` | `23` | Extra motive pressure does not rescue the power or hot-material penalty. |

The ejector cases reduce the recuperator hardware score, but they do not reduce total plant pain. The pain moves into a hot, high-power compressor, an ejector/diffuser that must recover high pressure in helium, and a direct-mixing control surface that changes reactor-inlet temperature by changing recirculation fraction.

## Finding

Concept disposition: `rejected` for primary Brayton loop compressor / recuperator service.

Do not replace the primary recuperator and cold compressor package with the hot-gas ejector concept in the current Brayton loop baseline.

Reasons:

- The motive stream must be a large fraction of total loop flow: about `29-41%` of the `550 kg/s` loop flow in the primary-ejector cases.
- Compressing helium at `1253 K` costs about `2.4-5.6 MJ/kg`, versus about `0.63 MJ/kg` for the current cold compressor basis.
- The hot motive compressor alone screens at about `550-885 MWe`, compared with about `347 MWe` for the full baseline compressor package.
- The only pressure-ratio case that is close to baseline pressure has no practical ejector pressure margin after nozzle, mixing, and diffuser losses.
- Higher motive pressure ratios give more ejector head but create hot compressor discharge temperatures of roughly `2060-2340 K` in this ideal-gas screen.
- Direct mixing avoids recuperator surface area but destroys temperature separation that a recuperator uses more reversibly.

The concept may remain as a small side-stream trim, startup warmup, anti-surge recycle, or transient thermal-management idea if a later controls study identifies a narrow use case. It should not be advanced as the main compressor / recuperator replacement without a new cycle reason that overcomes the hot-compression penalty.

## Required Follow-On Work

- Keep the baseline high-effectiveness recuperator as the primary architecture while cycle reconciliation continues.
- Do not spend further primary-architecture design effort on this ejector concept unless a later whole-cycle model changes the hot-compression penalty by a large margin.
- If the ejector idea is revisited, restrict it to small side-stream fractions first, not full-loop compression duty.
- Add real helium property tables before any second-pass thermal claims.
- Add an ejector-efficiency and diffuser-pressure-recovery model only if a credible non-primary use case is identified.
- Reconcile recuperator effectiveness, reactor-inlet target temperature, turbine exhaust temperature, and pressure losses in one whole-cycle model.
