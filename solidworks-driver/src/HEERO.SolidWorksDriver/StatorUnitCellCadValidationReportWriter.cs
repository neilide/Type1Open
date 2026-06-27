using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class StatorUnitCellCadValidationReportWriter
{
    public string Write(BuildRequest request, BuildResult result, List<string> warnings)
    {
        var outputDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "calculation reports");
        Directory.CreateDirectory(outputDirectory);

        var stageId = request.MotorSection.StageIndex.ToString("00", CultureInfo.InvariantCulture);
        var path = Path.Combine(
            outputDirectory,
            $"{SanitizeFileName(request.ProjectName)}_COMP_STAGE_{stageId}_CAD_PLACEMENT_VALIDATION_REPORT.md");
        var geometry = StatorMotorGeometry.FromMotorSection(request.MotorSection, warnings);
        File.WriteAllText(path, BuildMarkdown(request, result, geometry), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdown(BuildRequest request, BuildResult result, StatorMotorGeometry geometry)
    {
        var section = request.MotorSection;
        var stageId = section.StageIndex.ToString("00", CultureInfo.InvariantCulture);
        var slotsPerPole = section.StatorSlotCount / 2.0;
        var slotsPerPolePerPhase = slotsPerPole / 3.0;
        var unitCellSlotsPerPoleFraction = geometry.UnitCellSlotCount / slotsPerPole;
        var expectedCouponWidth = 104.3;
        var couponWidthDelta = Math.Abs(geometry.CouponWidthMm - expectedCouponWidth);
        var couponWidthStatus = couponWidthDelta <= 0.5 ? "pass" : "fail";
        var toothStemStatus = Math.Abs(section.StatorToothStemWidthMm - 17.0) < 0.01 ? "pass" : "fail";
        var shoeWidthStatus = Math.Abs(section.StatorToothShoeWidthMm - 30.0) < 0.01 ? "pass" : "fail";
        var stackLengthStatus = Math.Abs(section.ActiveStackLengthMm - 95.0) < 0.01 ? "pass" : "fail";
        var laminationThicknessStatus = geometry.LaminationSheetThicknessMm > 0.0 ? "pass" : "fail";
        var coilCountStatus = geometry.SlotCoils.Count == geometry.UnitCellSlotCount ? "pass" : "fail";
        var assemblyStatus = result.Assembly is not null && File.Exists(result.Assembly) ? "pass" : "fail";
        var laminationPartStatus = result.MotorStatorPart is not null && File.Exists(result.MotorStatorPart) ? "pass" : "fail";
        var coilPartStatus = result.MotorCoilPart is not null && File.Exists(result.MotorCoilPart) ? "pass" : "fail";
        var buildSuccessStatus = result.Success ? "pass" : "fail";
        var overallStatus = new[]
        {
            buildSuccessStatus,
            assemblyStatus,
            laminationPartStatus,
            coilPartStatus,
            couponWidthStatus,
            toothStemStatus,
            shoeWidthStatus,
            stackLengthStatus,
            laminationThicknessStatus,
            coilCountStatus
        }.All(value => value == "pass")
            ? "analytical precheck pass"
            : "analytical precheck fail";

        var slotCenters = string.Join(", ", geometry.SlotCenterXMm.Select(value => $"{Fmt(value)} mm"));
        var toothCenters = string.Join(", ", geometry.ToothCenterXMm.Select(value => $"{Fmt(value)} mm"));
        var firstCoil = geometry.SlotCoils[0];
        var laminationSpacing = geometry.LaminationStackCount > 1
            ? geometry.StackLengthMm / geometry.LaminationStackCount
            : geometry.StackLengthMm;

        return $@"# COMP_STAGE_{stageId} Stator Unit-Cell CAD Placement Validation Report

## Scope

This report validates the spec-driven stator unit-cell assembly before treating the local tooth/slot/coil geometry as correct for full annular regeneration.

Built assembly:

```text
Project: {request.ProjectName}
CAD construction mode: {request.CadConstruction.Mode}
motor_section.build_scope: {section.BuildScope}
Topology: 3-phase, 2-pole induction stator coupon
Unit cell: {geometry.UnitCellToothCount} teeth / {geometry.UnitCellSlotCount} slots
Full stator slots: {section.StatorSlotCount}
Slots per pole: {Fmt(slotsPerPole)}
Slots per pole per phase: {Fmt(slotsPerPolePerPhase)}
Unit-cell slot fraction of one pole: {Fmt(unitCellSlotsPerPoleFraction)}
```

The coupon is a **local pole-region slice**, not a full electrical pole. For this 36-slot / 2-pole motor, one pole spans `{Fmt(slotsPerPole)}` slots; this coupon shows `{geometry.UnitCellSlotCount}` adjacent slots for tooth-shoe, lamination-sheet, and coil-side review.

## Coupon Axes

| Axis | Direction | CAD usage |
| --- | --- | --- |
| X | tangential | tooth/slot centers, coil placement |
| Y | axial | lamination stack, coil length |
| radial | bore to air-gap | lamination profile sketch on Front plane |

Lamination sheets are separate parts extruded thin along Y and instanced along the stack. Slot coils are separate parts instanced into each slot bay.

## Spec-Derived Geometry

| Field | Calculated | TF-CALC-000037 target | Status |
| --- | ---: | ---: | --- |
| Coupon tangential width | `{Fmt(geometry.CouponWidthMm)} mm` | `{Fmt(expectedCouponWidth)} mm` | `{couponWidthStatus}` |
| Slot pitch at air-gap | `{Fmt(geometry.SlotPitchMm)} mm` | `43.6 mm` | reference |
| Yoke depth | `{Fmt(geometry.YokeDepthMm)} mm` | `78.0 mm` | reference |
| Slot radial depth | `{Fmt(geometry.SlotDepthMm)} mm` | `62.0 mm` | reference |
| Tooth stem width | `{Fmt(section.StatorToothStemWidthMm)} mm` | `17.0 mm` | `{toothStemStatus}` |
| Tooth shoe width | `{Fmt(section.StatorToothShoeWidthMm)} mm` | `30.0 mm` | `{shoeWidthStatus}` |
| Active stack length | `{Fmt(section.ActiveStackLengthMm)} mm` | `95.0 mm` | `{stackLengthStatus}` |
| Lamination sheet thickness | `{Fmt(geometry.LaminationSheetThicknessMm)} mm` | `0.35 mm` | `{laminationThicknessStatus}` |
| Lamination assembly instances | `{geometry.LaminationStackCount}` | review stack | reference |
| Lamination instance spacing | `{Fmt(laminationSpacing)} mm` | evenly across stack | reference |

## Component Placement

| Component | Expected placement | Status |
| --- | --- | --- |
| Lamination sheet origin | centered at X=0, Y=0, radial from bore | reference |
| Lamination sheet `{geometry.LaminationStackCount}` instances | Y from `-{Fmt(geometry.StackLengthMm / 2.0)}` to `+{Fmt(geometry.StackLengthMm / 2.0)} mm` | reference |
| Tooth center X | `{toothCenters}` | reference |
| Slot center X | `{slotCenters}` | reference |
| Coil solid width x axial x radial | `{Fmt(firstCoil.TangentialWidthMm)} x {Fmt(firstCoil.AxialLengthMm)} x {Fmt(firstCoil.RadialEndMm - firstCoil.RadialStartMm)} mm` | reference |
| Coil instances | one per slot at slot center X, Y=0 | `{coilCountStatus}` |

## Artifact Checks

| Check | Value | Status |
| --- | --- | --- |
| SolidWorks build success | `{result.Success}` | `{buildSuccessStatus}` |
| Assembly file exists | `{result.Assembly ?? "missing"}` | `{assemblyStatus}` |
| Lamination sheet part exists | `{result.MotorStatorPart ?? "missing"}` | `{laminationPartStatus}` |
| Slot coil part exists | `{result.MotorCoilPart ?? "missing"}` | `{coilPartStatus}` |
| Parasolid export | `{result.Parasolid ?? "missing"}` | reference |
| STL export | `{result.Stl ?? "missing"}` | reference |

Overall analytical placement status: `{overallStatus}`.

## Visual Acceptance Checklist

Review the open SolidWorks assembly and confirm:

1. Lamination iron reads as one connected yoke + tooth stem + tooth shoe profile per sheet, not separate blocks.
2. Lamination sheets stack along Y (axial), not radially like a sandwich.
3. Slot bays are open voids beside tooth stems; coils sit in the slots, not on top of the iron.
4. Each tooth shoe is wider than its stem and protrudes toward the air-gap face.
5. Two coil solids are present, one in each slot bay of the coupon.

## Not Yet Verified

- SolidWorks interference detection between coils and laminations.
- True stamped-sheet slot cutout boolean (reference sketch only on lamination part).
- Full `{section.StatorSlotCount}`-slot annular pattern.
- Winding turn layout, end turns, and phase connection.
- Mass properties and iron/copper volume against electromagnetic calc targets.

The coupon is accepted for **local geometry review only** when the visual checklist passes and the analytical checks above are green.
";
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
