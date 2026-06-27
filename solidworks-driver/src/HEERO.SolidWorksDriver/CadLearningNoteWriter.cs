using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed record CadBuildPhaseTiming(string Name, TimeSpan Duration);

public sealed class CadLearningNoteWriter
{
    public string Write(
        BuildRequest request,
        BuildResult result,
        IReadOnlyList<CadBuildPhaseTiming> phaseTimings,
        TimeSpan totalElapsed,
        string resultPath)
    {
        var specificationsDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "specifications");
        Directory.CreateDirectory(specificationsDirectory);

        var path = Path.Combine(specificationsDirectory, "CAD_learning_notes.md");
        var includeHeader = !File.Exists(path);
        File.AppendAllText(path, BuildMarkdownEntry(request, result, phaseTimings, totalElapsed, resultPath, includeHeader), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdownEntry(
        BuildRequest request,
        BuildResult result,
        IReadOnlyList<CadBuildPhaseTiming> phaseTimings,
        TimeSpan totalElapsed,
        string resultPath,
        bool includeHeader)
    {
        var builder = new StringBuilder();
        if (includeHeader)
        {
            builder.AppendLine("# CAD Learning Notes");
            builder.AppendLine();
            builder.AppendLine("Cumulative notes from TurboForge SolidWorks driver runs. These entries are deterministic run records for the agent to learn from later.");
            builder.AppendLine();
        }

        builder.AppendLine($"## {DateTimeOffset.Now:yyyy-MM-dd HH:mm:ss zzz} - {request.ProjectName} - {(result.Success ? "Succeeded" : "Failed")}");
        builder.AppendLine();
        builder.AppendLine($"- Result: {(result.Success ? "success" : "failure")}");
        builder.AppendLine($"- Total elapsed: {Fmt(totalElapsed.TotalMilliseconds)} ms");
        builder.AppendLine($"- Result file: `{resultPath}`");
        builder.AppendLine($"- Output directory: `{request.SolidWorks.OutputDirectory}`");
        builder.AppendLine($"- SolidWorks visible: {request.SolidWorks.Visible}");
        builder.AppendLine($"- Save native: {request.SolidWorks.SaveNative}");
        builder.AppendLine($"- Export Parasolid: {request.SolidWorks.ExportParasolid}");
        builder.AppendLine();

        builder.AppendLine("### Phase Timings");
        builder.AppendLine();
        if (phaseTimings.Count == 0)
        {
            builder.AppendLine("- No phase timings were recorded.");
        }
        else
        {
            foreach (var timing in phaseTimings)
            {
                builder.AppendLine($"- {timing.Name}: {Fmt(timing.Duration.TotalMilliseconds)} ms");
            }
        }

        builder.AppendLine();
        builder.AppendLine("### Warnings");
        builder.AppendLine();
        AppendList(builder, result.Warnings, "No CAD warnings were returned.");

        builder.AppendLine();
        builder.AppendLine("### Errors");
        builder.AppendLine();
        AppendList(builder, result.Errors, "No CAD errors were returned.");

        builder.AppendLine();
        builder.AppendLine("### Output Paths");
        builder.AppendLine();
        AppendOptionalPath(builder, "Native part", result.NativePart);
        AppendOptionalPath(builder, "Rotor part", result.RotorPart);
        AppendOptionalPath(builder, "Motor rotor part", result.MotorRotorPart);
        AppendOptionalPath(builder, "Motor stator part", result.MotorStatorPart);
        AppendOptionalPath(builder, "Blade part", result.BladePart);
        AppendOptionalPath(builder, "Assembly", result.Assembly);
        AppendOptionalPath(builder, "Parasolid", result.Parasolid);
        AppendOptionalPath(builder, "STL", result.Stl);
        AppendOptionalPath(builder, "1/10 printer part", result.PrinterPart);
        AppendOptionalPath(builder, "1/10 printer STL", result.PrinterStl);
        AppendOptionalPath(builder, "Design justification", result.DesignJustification);
        AppendOptionalPath(builder, "CAD validation report", result.CadValidationReport);

        builder.AppendLine();
        builder.AppendLine("### Request Snapshot");
        builder.AppendLine();
        builder.AppendLine($"- Machine type: {request.MachineType}");
        builder.AppendLine($"- CAD construction mode: {request.CadConstruction.Mode}");
        builder.AppendLine($"- Blade count: {request.Rotor.BladeCount}");
        builder.AppendLine($"- Hub radius: {Fmt(request.Rotor.HubRadiusMm)} mm");
        builder.AppendLine($"- Tip radius: {Fmt(request.Rotor.TipRadiusMm)} mm");
        builder.AppendLine($"- Disk thickness: {Fmt(request.Rotor.DiskThicknessMm)} mm");
        builder.AppendLine($"- Shaft bore radius: {Fmt(request.Rotor.ShaftBoreRadiusMm)} mm");
        builder.AppendLine($"- Root chord: {Fmt(request.Rotor.Blade.RootChordMm)} mm");
        builder.AppendLine($"- Tip chord: {Fmt(request.Rotor.Blade.TipChordMm)} mm");
        builder.AppendLine($"- Root stagger: {Fmt(request.Rotor.Blade.RootStaggerDeg)} deg");
        builder.AppendLine($"- Tip stagger: {Fmt(request.Rotor.Blade.TipStaggerDeg)} deg");
        builder.AppendLine();

        return builder.ToString();
    }

    private static void AppendList(StringBuilder builder, IReadOnlyList<string> values, string emptyMessage)
    {
        if (values.Count == 0)
        {
            builder.AppendLine($"- {emptyMessage}");
            return;
        }

        foreach (var value in values)
        {
            builder.AppendLine($"- {value}");
        }
    }

    private static void AppendOptionalPath(StringBuilder builder, string label, string? path)
    {
        builder.AppendLine(string.IsNullOrWhiteSpace(path) ? $"- {label}: not generated" : $"- {label}: `{path}`");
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
}
