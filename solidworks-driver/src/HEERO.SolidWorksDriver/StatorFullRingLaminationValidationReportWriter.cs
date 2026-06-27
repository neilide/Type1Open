using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public static class StatorFullRingLaminationValidationReportWriter
{
    public static string Write(BuildRequest request, BuildResult result, List<string> warnings)
    {
        var outputDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "calculation reports");
        Directory.CreateDirectory(outputDirectory);

        var stageId = request.MotorSection.StageIndex.ToString("00", CultureInfo.InvariantCulture);
        var path = Path.Combine(
            outputDirectory,
            $"{SanitizeFileName(request.ProjectName)}_COMP_STAGE_{stageId}_CAD_PLACEMENT_VALIDATION_REPORT.md");
        var geometry = StatorFullRingGeometry.FromMotorSection(request.MotorSection, new List<string>());
        File.WriteAllText(path, BuildMarkdown(request, result, geometry, warnings), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdown(
        BuildRequest request,
        BuildResult result,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        var section = request.MotorSection;
        var stageId = section.StageIndex.ToString("00", CultureInfo.InvariantCulture);
        var coilRadius = geometry.CoilProfileCircles.Count > 0
            ? geometry.CoilProfileCircles[0].RadiusMm
            : 0.0;

        var warningLines = string.Join(Environment.NewLine, warnings.Select(w => $"- {w}"));
        return $@"# TurboForge Cassette Compressor Stage {stageId} Stator Full-Ring Lamination Sheet CAD Validation

Serial: TF-CALC-000038 (layout), TF-CADREC (this build)
Status: draft validation checklist

## Build scope

- `motor_section.build_scope`: `stator_lamination_sheet`
- Output part: `COMP_STAGE_{stageId}_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT`
- Stator slots: `{section.StatorSlotCount}`
- Lamination sheet thickness: `{geometry.LaminationSheetThicknessMm:0.###} mm`
- Coil-profile construction circles: `{geometry.CoilProfileCircles.Count}` (`2` per slot, top/bottom proxy)

## Sketch contents

- Closed lamination iron profile on Front plane (X tangential, Y radial from bore center)
- Axial extrude thickness = one lamination sheet (`{geometry.LaminationSheetThicknessMm:0.###} mm`, symmetric mid-plane)
- Construction circles in the same sketch show double-layer coil-pack proxies per slot

## Manual review checklist

| Check | Expected |
| --- | --- |
| Slot count | `{section.StatorSlotCount}` open mouths between teeth |
| Inner bore radius | `{section.StatorInnerRadiusMm:0.###} mm` |
| Yoke outer radius | `{section.StatorYokeOuterRadiusMm:0.###} mm` |
| Tooth tip radius | `{section.StatorOuterRadiusMm:0.###} mm` |
| Construction circles per slot | `2` (top + bottom coil proxy) |
| Coil circle radius proxy | `~{coilRadius:0.###} mm` |

## Warnings

{warningLines}

## Result paths

- Native: `{result.MotorStatorPart}`
- Parasolid: `{result.Parasolid}`
- STL: `{result.Stl}`
";
    }

    private static string SanitizeFileName(string value)
    {
        var invalid = Path.GetInvalidFileNameChars();
        return string.Concat(value.Select(ch => invalid.Contains(ch) ? '_' : ch));
    }

    private static string GetProjectRoot(string solidWorksOutputDirectory)
    {
        var current = new DirectoryInfo(solidWorksOutputDirectory);
        while (current is not null)
        {
            if (current.Name.Equals("current", StringComparison.OrdinalIgnoreCase))
            {
                return current.FullName;
            }

            current = current.Parent;
        }

        return Path.GetFullPath(Path.Combine(solidWorksOutputDirectory, "..", ".."));
    }
}
