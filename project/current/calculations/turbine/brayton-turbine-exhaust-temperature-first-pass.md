# Brayton Turbine Exhaust Temperature First-Pass Calculation

Serial: `TF-CALC-000015`
Status: ready-for-review
Source artifacts: `TF-SPEC-000006`, `TF-CALC-000001`, `TF-CALC-000011`, `TF-CALC-000014`

## Table Of Contents

- [Purpose](#purpose)
- [Boundary](#boundary)
- [Inputs](#inputs)
- [Equations](#equations)
- [Nominal Exhaust Temperature](#nominal-exhaust-temperature)
- [Turbine Inlet Temperature Sweep](#turbine-inlet-temperature-sweep)
- [Efficiency Sensitivity](#efficiency-sensitivity)
- [Pressure Ratio Sensitivity](#pressure-ratio-sensitivity)
- [Recuperator And Heat Rejection Implication](#recuperator-and-heat-rejection-implication)
- [Finding](#finding)
- [Required Follow-On Work](#required-follow-on-work)

## Purpose

This report sharpens the turbine exhaust temperature placeholder for the Civilization Engine closed helium Brayton loop so downstream recuperator and heat-rejection models have a better first-pass hot-side inlet value.

The previous broad `950-1,100 K` turbine exhaust placeholder is not carried forward as the active calculation value. Under the current `2:1` turbine pressure ratio and helium assumptions, the exhaust temperature is materially hotter.

This report is a public-safe thermodynamic calculation. It is not a turbine map, build-ready turbine design, operational procedure, safety case, licensing basis, or heat-exchanger procurement specification.

## Boundary

This calculation only treats the closed helium Brayton power-conversion loop at the public-safe balance-of-plant level. It does not define restricted reactor internals, fuel details, neutronics, burnup, criticality, safeguards-sensitive layouts, or controlled vendor data.

## Inputs

| Quantity | Value |
| --- | ---: |
| Working fluid | `helium` |
| Turbine inlet pressure | `7.5 MPa` |
| Turbine exhaust pressure | `3.75 MPa` at nominal `2:1` pressure ratio |
| Nominal turbine pressure ratio | `2.0` |
| Nominal turbine inlet temperature | `1600 K` |
| Turbine inlet sweep | `1500-1700 K` |
| Turbine isentropic efficiency placeholder | `0.90` nominal |
| Helium `gamma` | `1.66` |
| Helium `cp` | `5193 J/kg-K` |
| Helium `R` | `2077 J/kg-K` |
| Total loop mass flow | `550 kg/s` |
| Preferred turbine-generator train count | `3` |
| Mass flow per turbine train | `183 kg/s` |

## Equations

```text
T_out_s = T_in * (P_out / P_in)^((gamma - 1) / gamma)
T_out = T_in - eta_t * (T_in - T_out_s)
w_t = cp * (T_in - T_out)
P_train = mdot_train * w_t
rho = P / (R * T)
```

## Nominal Exhaust Temperature

For the current nominal case:

```text
T_in = 1600 K
P_in = 7.5 MPa
P_out = 3.75 MPa
pressure ratio = 2.0
eta_t = 0.90

T_out_s = 1215 K
T_out = 1253 K
w_t = 1.801 MJ/kg
P_train = 330 MWe
```

Nominal first-pass turbine exhaust temperature:

```text
Turbine exhaust temperature: 1253 K
```

## Turbine Inlet Temperature Sweep

| Turbine Inlet | Isentropic Exhaust | Actual Exhaust | Specific Work | Gross Power Per Train | Exhaust Volumetric Flow Per Train |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `1500 K` | `1139 K` | `1175 K` | `1.689 MJ/kg` | `310 MWe` | `119 m3/s` |
| `1600 K` | `1215 K` | `1253 K` | `1.801 MJ/kg` | `330 MWe` | `127 m3/s` |
| `1700 K` | `1291 K` | `1331 K` | `1.914 MJ/kg` | `351 MWe` | `135 m3/s` |

Active first-pass exhaust range for the current `1500-1700 K` turbine inlet band:

```text
Turbine exhaust temperature range: 1175-1331 K
Nominal heat-rejection model inlet from turbine exhaust: about 1250 K
```

## Efficiency Sensitivity

Holding `T_in = 1600 K` and pressure ratio `2.0`:

| Turbine Efficiency | Actual Exhaust | Specific Work | Gross Power Per Train |
| ---: | ---: | ---: | ---: |
| `0.86` | `1269 K` | `1.721 MJ/kg` | `316 MWe` |
| `0.88` | `1261 K` | `1.761 MJ/kg` | `323 MWe` |
| `0.90` | `1253 K` | `1.801 MJ/kg` | `330 MWe` |
| `0.92` | `1245 K` | `1.841 MJ/kg` | `338 MWe` |

## Pressure Ratio Sensitivity

Holding `T_in = 1600 K` and `eta_t = 0.90`:

| Pressure Ratio | Exhaust Pressure | Actual Exhaust | Specific Work | Gross Power Per Train |
| ---: | ---: | ---: | ---: | ---: |
| `1.8` | `4.17 MPa` | `1300 K` | `1.558 MJ/kg` | `286 MWe` |
| `2.0` | `3.75 MPa` | `1253 K` | `1.801 MJ/kg` | `330 MWe` |
| `2.2` | `3.41 MPa` | `1212 K` | `2.012 MJ/kg` | `369 MWe` |
| `2.4` | `3.12 MPa` | `1177 K` | `2.198 MJ/kg` | `403 MWe` |

Interpretation:

- Exhaust temperature is strongly tied to expansion ratio.
- The old `950-1,100 K` exhaust placeholder would require a substantially larger effective expansion ratio, lower inlet temperature, different efficiency assumption, or a revised cycle definition.
- For the current pressure architecture, `~1250 K` is the sharper nominal turbine exhaust value.

## Recuperator And Heat Rejection Implication

The recuperator and heat-rejection model should use the turbine exhaust as the hot-side inlet. With the nominal `1253 K` exhaust, the old heat-rejection placeholder is too cold for the hot-side inlet.

If the cold side is only heated from the current compressor discharge estimate `446 K` to the current reactor inlet target `900 K`, the hot side would give up about `454 K` of temperature rise in an equal-heat-capacity ideal-gas estimate:

| Turbine Inlet | Turbine Exhaust | Hot-Side Outlet If Cold Side Reaches `900 K` | Effective Recuperator Fraction For `900 K` Reactor Inlet |
| ---: | ---: | ---: | ---: |
| `1500 K` | `1175 K` | `721 K` | `62%` |
| `1600 K` | `1253 K` | `799 K` | `56%` |
| `1700 K` | `1331 K` | `877 K` | `51%` |

This creates a second cycle-consistency flag: if the recuperator effectiveness remains near `90%`, the cold-side outlet would rise much hotter than the current `900 K` reactor inlet placeholder for the nominal exhaust temperature. The next heat-rejection model should therefore carry both:

- turbine exhaust hot-side inlet: about `1250 K` nominal;
- recuperator hot-side outlet: about `800 K` nominal if the reactor inlet target remains near `900 K` and equal heat capacity is assumed.

## Finding

Use this value for the next heat-rejection and recuperator model pass:

```text
Nominal turbine exhaust temperature: 1250 K
First-pass turbine exhaust range across 1500-1700 K inlet band: 1175-1331 K
Nominal exhaust volumetric flow per turbine train: 127 m3/s
Nominal gross output per turbine train: 330 MWe
```

Do not continue using `950-1,100 K` as the active turbine exhaust value for the current `2:1` pressure architecture. Keep it only as older placeholder context until a revised cycle model proves a cooler exhaust state.

## Required Follow-On Work

- Update the recuperator and heat-rejection model around `~1250 K` nominal turbine exhaust.
- Reconcile recuperator effectiveness, reactor inlet target, compressor discharge temperature, and turbine exhaust temperature in one cycle model.
- Add pressure losses through turbine inlet ducts, turbine exhaust ducts, recuperator hot side, and bypass paths.
- Replace constant helium properties with reviewed property data when moving beyond conceptual placeholders.
- Decide whether the active pressure ratio remains `2.0` after cycle reconciliation.
