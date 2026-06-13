# Brayton Loop Baby-Step Roadmap

## Table Of Contents

- [Role In Civilization Engine](#role-in-civilization-engine)
- [Step Sequence](#step-sequence)
- [Done For This First Roadmap Slice](#done-for-this-first-roadmap-slice)

## Role In Civilization Engine

The Brayton Loop is the first practical engineering path from mega-level campus concept toward physical systems. It provides a public-safe way to break the campus into real components without publishing sensitive reactor internals or restricted nuclear details.

## Step Sequence

1. **Reactor Block Placeholder**
   - Treat the reactor as a black-box heat source.
   - Record only external thermal, electrical, structural, logistics, and compliance interfaces.
   - Do not model core internals, fuel geometry, control rod worth, criticality, burnup, isotope evolution, or sensitive materials.

2. **Primary Containment Placeholder**
   - Define conceptual containment envelope, interface zones, service penetrations at label level, inspection access, and 1:10 model boundaries.
   - Avoid physical protection details, security-sensitive layouts, and regulated operational procedures.

3. **Primary Brayton Loop Components**
   - Track public-safe placeholders for turbine, compressor, recuperator, heat exchangers, generator, valves, ducts, instrumentation zones, and maintenance envelopes.
   - Use simplified thermodynamic labels first; defer sizing and optimization.

4. **Secondary Rankine System**
   - Represent steam bottoming cycle components as public-safe conceptual objects: steam generator interface, turbine hall, condenser, feedwater system, and balance-of-plant boundary.
   - Keep detailed performance optimization deferred.

5. **Final Heat Rejection**
   - Represent cooling towers, air coolers, heat sinks, thermal discharge zones, or hybrid heat rejection as conceptual modules.
   - Tie water use and heat rejection assumptions back to later scenario models.

6. **Rail And Crane Access**
   - Define rail access, heavy-haul corridors, crane pads, module laydown zones, and maintenance logistics as public-safe layout concepts.
   - Defer detailed crane load calculations, security plans, and restricted facility access details.

7. **ReprocessingPlaceholder Boundary**
   - Represent the facility as a compliance-sensitive boundary object only.
   - Capture purpose, external interfaces, exclusion rules, safeguards flags, and expert-review status.
   - Do not include reprocessing chemistry, equipment trains, process parameters, material accountancy methods, or operational workflows.

8. **1:10 Print Model Path**
   - Create simplified physical parts that communicate layout and system relationships.
   - Respect FDM limits: avoid thin walls, fragile details, unsupported overhangs, tiny pipes, and security-sensitive detail.
   - Keep original CAD, STL exports, print notes, and source manifests organized by assembly.

## Done For This First Roadmap Slice

- The roadmap exists as a manifest-tracked specification.
- The roadmap explicitly maps mega-level scope to the first practical component path.
- Restricted nuclear and safeguards-sensitive detail remains excluded.
