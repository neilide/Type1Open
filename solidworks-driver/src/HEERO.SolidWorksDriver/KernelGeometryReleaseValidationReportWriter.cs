using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public static class KernelGeometryReleaseValidationReportWriter
{
    public static string Write(
        BuildRequest request,
        BuildResult result,
        KernelGeometryReleaseOutputs outputs,
        List<string> warnings)
    {
        var outputDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "calculation reports");
        Directory.CreateDirectory(outputDirectory);

        var path = Path.Combine(
            outputDirectory,
            $"{SanitizeFileName(request.ProjectName)}_KERNEL_GEOMETRY_RELEASE_VALIDATION_REPORT.md");
        File.WriteAllText(path, BuildMarkdown(request, result, outputs, warnings), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdown(
        BuildRequest request,
        BuildResult result,
        KernelGeometryReleaseOutputs outputs,
        List<string> warnings)
    {
        var kernel = outputs.KernelBuildResult;
        var metrics = outputs.KernelMetrics;
        var warningLines = warnings.Count > 0
            ? string.Join(Environment.NewLine, warnings.Select(w => $"- {w}"))
            : "- none";

        var metricsSection = metrics is null
            ? "Kernel metrics.json was not available for comparison."
            : $@"| Metric | Kernel value |
| --- | --- |
| Mass | `{metrics.MassKg.ToString("0.######", CultureInfo.InvariantCulture)} kg` |
| Volume | `{metrics.VolumeMm3.ToString("0.###", CultureInfo.InvariantCulture)} mm^3` |
| Slot count | `{metrics.SlotCount?.ToString(CultureInfo.InvariantCulture) ?? "n/a"}` |
| BBox X | `{metrics.BoundingBoxMm?.XMin:0.###}` to `{metrics.BoundingBoxMm?.XMax:0.###}` mm |
| BBox Y | `{metrics.BoundingBoxMm?.YMin:0.###}` to `{metrics.BoundingBoxMm?.YMax:0.###}` mm |
| BBox Z | `{metrics.BoundingBoxMm?.ZMin:0.###}` to `{metrics.BoundingBoxMm?.ZMax:0.###}` mm |";

        return $@"# TurboForge Kernel Geometry Release Validation

Status: draft import-only release validation

## Release mode

- `cad_construction.mode`: `kernel_geometry_release`
- Kernel build result: `{request.CadConstruction.KernelBuildResultPath}`
- Geometry IR: `{request.CadConstruction.GeometryIrPath ?? kernel.GeometryIr ?? "not recorded"}`
- Imported STEP: `{kernel.Step}`

## Kernel metrics

{metricsSection}

## SolidWorks release outputs

| Artifact | Path |
| --- | --- |
| Native part | `{result.NativePart}` |
| Parasolid | `{result.Parasolid}` |
| STL | `{result.Stl}` |

## Warnings

{warningLines}

## Notes

SolidWorks performed STEP import and native export only. Geometry authoring occurred in the geometry-kernels runner.
";
    }

    private static string SanitizeFileName(string value)
    {
        var invalid = Path.GetInvalidFileNameChars();
        var builder = new StringBuilder(value.Length);
        foreach (var character in value)
        {
            builder.Append(invalid.Contains(character) ? '_' : character);
        }

        return builder.ToString();
    }

    private static string GetProjectRoot(string outputDirectory)
    {
        var current = new DirectoryInfo(Path.GetFullPath(outputDirectory));
        while (current is not null)
        {
            var manifestPath = Path.Combine(current.FullName, "manifest.json");
            if (File.Exists(manifestPath))
            {
                return current.FullName;
            }

            current = current.Parent;
        }

        return Path.GetFullPath(outputDirectory);
    }
}
