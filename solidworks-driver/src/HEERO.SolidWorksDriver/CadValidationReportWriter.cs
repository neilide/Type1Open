using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class CadValidationReportWriter
{
    public string Write(BuildRequest request, DerivedRotorParameters derived)
    {
        var outputDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "calculation reports");
        Directory.CreateDirectory(outputDirectory);

        var stageId = request.Rotor.StageIndex.ToString("00", CultureInfo.InvariantCulture);
        var path = Path.Combine(outputDirectory, $"{SanitizeFileName(request.ProjectName)}_COMP_STAGE_{stageId}_CAD_PLACEMENT_VALIDATION_REPORT.md");
        File.WriteAllText(path, BuildMarkdown(request, derived, stageId), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdown(BuildRequest request, DerivedRotorParameters derived, string stageId)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;
        var attachment = request.BladeAttachment;
        var isIntegratedBlisk = request.CadConstruction.Mode == "integrated_blisk";
        var hubPitch = 2.0 * Math.PI * rotor.HubRadiusMm / rotor.BladeCount;
        var tipPitch = 2.0 * Math.PI * rotor.TipRadiusMm / rotor.BladeCount;
        var socketOpening = attachment.DovetailBaseWidthMm + attachment.SocketClearanceMm;
        var socketOpeningRatio = socketOpening / hubPitch;
        var rootAxialProjection = AxialProjection(blade.RootChordMm, blade.RootStaggerDeg);
        var tipAxialProjection = AxialProjection(blade.TipChordMm, blade.TipStaggerDeg);
        var meanChord = (blade.RootChordMm + blade.TipChordMm) / 2.0;
        var meanThickness = (blade.RootThicknessMm + blade.TipThicknessMm) / 2.0;
        var meanStagger = (blade.RootStaggerDeg + blade.TipStaggerDeg) / 2.0;
        var rootTangentialEnvelope = TangentialEnvelope(blade.RootChordMm, blade.RootThicknessMm, blade.RootStaggerDeg);
        var meanTangentialEnvelope = TangentialEnvelope(meanChord, meanThickness, meanStagger);
        var tipTangentialEnvelope = TangentialEnvelope(blade.TipChordMm, blade.TipThicknessMm, blade.TipStaggerDeg);
        var rootTangentialRatio = rootTangentialEnvelope / hubPitch;
        var meanTangentialRatio = meanTangentialEnvelope / derived.BladePitchAtMeanRadiusMm;
        var tipTangentialRatio = tipTangentialEnvelope / tipPitch;
        var maxAirfoilAxialEnvelope = Math.Max(rootAxialProjection, tipAxialProjection) + Math.Abs(blade.SweepMm);
        var rowThicknessRatio = rotor.DiskThicknessMm / maxAirfoilAxialEnvelope;
        var socketStatus = isIntegratedBlisk ? "not applicable" : socketOpeningRatio <= 0.85 ? "pass" : "fail";
        var rootFitStatus = isIntegratedBlisk ? "not applicable" : attachment.DovetailBaseWidthMm <= socketOpening ? "pass" : "fail";
        var thicknessStatus = rowThicknessRatio is >= 1.10 and <= 1.80 ? "pass" : "fail";
        var rootTangentialStatus = isIntegratedBlisk ? "integrated-blisk review" : rootTangentialRatio <= 0.95 ? "pass" : "fail";
        var meanTangentialStatus = isIntegratedBlisk ? "integrated-blisk review" : meanTangentialRatio <= 0.95 ? "pass" : "fail";
        var tipTangentialStatus = isIntegratedBlisk ? "integrated-blisk review" : tipTangentialRatio <= 0.95 ? "pass" : "fail";
        var tipClearanceStatus = blade.TipClearanceMm > 0.0 ? "pass" : "fail";
        var baseStatuses = new[] { thicknessStatus, tipClearanceStatus };
        var assemblyOnlyStatuses = new[] { socketStatus, rootFitStatus, rootTangentialStatus, meanTangentialStatus, tipTangentialStatus };
        var overallStatus = baseStatuses.All(value => value == "pass")
                            && (isIntegratedBlisk || assemblyOnlyStatuses.All(value => value == "pass"))
            ? "analytical precheck pass"
            : "analytical precheck fail";

        return $@"# COMP_STAGE_{stageId}_ROTOR CAD Placement Validation Report

## Scope

This report validates the V1 SolidWorks bridge request before treating the generated geometry as a useful conceptual rotor-row assembly.

Built row:

```text
Compressor stage index: {rotor.StageIndex}
Row type: rotor row only
CAD construction mode: {request.CadConstruction.Mode}
Blade count: {rotor.BladeCount}
Rotor component name target: COMP_STAGE_{stageId}_ROTOR
Blade component name target: COMP_STAGE_{stageId}_ROTOR_BLADE_001 through COMP_STAGE_{stageId}_ROTOR_BLADE_{rotor.BladeCount:000}
```

This is not a full compressor stage. The V1 bridge output does not include the stator row, casing, interstage gaps, seals, bearing housings, or the full `32` stage compressor stack.

Integrated blisk mode removes the separate dovetail blade / rotor interface for this row. Blade-to-hub manufacturability is handled as one printed rotor/blade part, not by shrinking the aero blade count or chord.

## Geometry Controls

Blade geometry is controlled by the request parameters below. The V1 blade model uses linear interpolation between root and tip values; it does not yet use real airfoil coordinates or solver-backed stage-specific sections.

| Field | Value |
| --- | ---: |
| Hub radius | `{Fmt(rotor.HubRadiusMm)} mm` |
| Tip radius | `{Fmt(rotor.TipRadiusMm)} mm` |
| Disk / rotor-row thickness | `{Fmt(rotor.DiskThicknessMm)} mm` |
| Shaft bore radius | `{Fmt(rotor.ShaftBoreRadiusMm)} mm` |
| Root / tip chord | `{Fmt(blade.RootChordMm)} / {Fmt(blade.TipChordMm)} mm` |
| Root / tip thickness | `{Fmt(blade.RootThicknessMm)} / {Fmt(blade.TipThicknessMm)} mm` |
| Root / tip stagger | `{Fmt(blade.RootStaggerDeg)} / {Fmt(blade.TipStaggerDeg)} deg` |
| Sweep | `{Fmt(blade.SweepMm)} mm` |
| Lean | `{Fmt(blade.LeanDeg)} deg` |
| Tip clearance | `{Fmt(blade.TipClearanceMm)} mm` |

## Analytical Fit Checks

| Check | Value | Status |
| --- | ---: | --- |
| Hub pitch | `{Fmt(hubPitch)} mm` | reference |
| Mean pitch | `{Fmt(derived.BladePitchAtMeanRadiusMm)} mm` | reference |
| Tip pitch | `{Fmt(tipPitch)} mm` | reference |
| Socket opening | `{Fmt(socketOpening)} mm` | reference |
| Socket opening / hub pitch | `{Fmt(socketOpeningRatio)}` | `{socketStatus}` |
| Blade dovetail base width <= socket opening | `{Fmt(attachment.DovetailBaseWidthMm)} <= {Fmt(socketOpening)} mm` | `{rootFitStatus}` |
| Root axial chord projection | `{Fmt(rootAxialProjection)} mm` | reference |
| Tip axial chord projection | `{Fmt(tipAxialProjection)} mm` | reference |
| Max airfoil axial envelope with sweep | `{Fmt(maxAirfoilAxialEnvelope)} mm` | reference |
| Row thickness / max airfoil axial envelope | `{Fmt(rowThicknessRatio)}` | `{thicknessStatus}` |
| Root projected tangential envelope / hub pitch | `{Fmt(rootTangentialEnvelope)} / {Fmt(hubPitch)} mm = {Fmt(rootTangentialRatio)}` | `{rootTangentialStatus}` |
| Mean projected tangential envelope / mean pitch | `{Fmt(meanTangentialEnvelope)} / {Fmt(derived.BladePitchAtMeanRadiusMm)} mm = {Fmt(meanTangentialRatio)}` | `{meanTangentialStatus}` |
| Tip projected tangential envelope / tip pitch | `{Fmt(tipTangentialEnvelope)} / {Fmt(tipPitch)} mm = {Fmt(tipTangentialRatio)}` | `{tipTangentialStatus}` |
| Positive cold radial tip clearance | `{Fmt(blade.TipClearanceMm)} mm` | `{tipClearanceStatus}` |

Overall analytical placement status: `{overallStatus}`.

## Construction Placement Assumptions

{BuildPlacementAssumptionText(isIntegratedBlisk, rotor.BladeCount)}

The expected angular pitch is `{Fmt(360.0 / rotor.BladeCount)} deg`.

## Not Yet Verified

These items are still not proven by this report:

- SolidWorks physical interference detection between blade roots and rotor sockets.
- Mate constraints between each blade root and its socket. This is not applicable to integrated blisk mode, but remains unproven for separate-blade assemblies.
- Casing radial clearance.
- Stator-row clearance.
- Interstage axial gap.
- Full `32` stage stack collision / clearance.
- Dynamic growth, rotor runout, modal clearance, and manufacturing tolerance stack-up.

The generated CAD remains conceptual / non-build until those checks exist and pass.

For integrated blisk mode, high projected tangential envelope ratios are not used to shrink the aerodynamic blade definition. They are carried as geometry-review items until true body interference detection exists.
";
    }

    private static double AxialProjection(double chordMm, double staggerDeg)
    {
        return Math.Abs(chordMm * Math.Cos(CadMath.DegreesToRadians(staggerDeg)));
    }

    private static double TangentialEnvelope(double chordMm, double thicknessMm, double staggerDeg)
    {
        var stagger = CadMath.DegreesToRadians(staggerDeg);
        return Math.Abs(chordMm * Math.Sin(stagger)) + Math.Abs(thicknessMm * Math.Cos(stagger));
    }

    private static string BuildPlacementAssumptionText(bool isIntegratedBlisk, int bladeCount)
    {
        if (isIntegratedBlisk)
        {
            return $@"The V1 integrated blisk path creates one no-dovetail seed blade body in the same part, circular-patterns that seed body, then creates the final hub boss last.

The seed blade construction sequence is:

```text
temporary hub -> overbuilt blade loft -> root fillet attempt -> cut away temporary hub -> circular OD trim
```

The learned manual SolidWorks sequence uses a front-plane sketch line as the circular body-pattern axis, `BodyPattern=True`, `PatternElement=0`, `TotalInstances=64`, and the final hub boss after the pattern. The blade root is intentionally overbuilt inward by `4%` of blade span below the hub OD before the temporary-hub removal cut. The blade tip is intentionally overbuilt outward beyond the major rotor radius before the circular OD trim:

```text
angle_i = 2 * pi * i / blade_count
i = 0 through blade_count - 1
blade_count = {bladeCount}
root_overlap_mm = 0.04 * (tip_radius_mm - hub_radius_mm)
tip_overbuild_mm = 0.04 * (tip_radius_mm - hub_radius_mm)
trim_radius_mm = tip_radius_mm
```

The deliverable native artifact is a single SolidWorks part, not an assembly-saved-as-part workaround.";
        }

        return $@"The V1 assembly places each blade component by rotating the same blade part around the SolidWorks Z axis:

```text
angle_i = 2 * pi * i / blade_count
i = 0 through blade_count - 1
blade_count = {bladeCount}
```";
    }

    private static string Fmt(double value) => value.ToString("0.###", CultureInfo.InvariantCulture);

    private static string GetProjectRoot(string solidWorksOutputDirectory)
    {
        var outputDirectory = Path.GetFullPath(solidWorksOutputDirectory);
        var directoryInfo = new DirectoryInfo(outputDirectory);
        if (directoryInfo.Name.Equals("CAD files", StringComparison.OrdinalIgnoreCase) && directoryInfo.Parent is not null)
        {
            return directoryInfo.Parent.FullName;
        }

        return outputDirectory;
    }

    private static string SanitizeFileName(string value)
    {
        var invalidChars = Path.GetInvalidFileNameChars();
        var builder = new StringBuilder(value.Length);
        foreach (var character in value)
        {
            builder.Append(invalidChars.Contains(character) ? '_' : character);
        }

        return builder.ToString();
    }
}
