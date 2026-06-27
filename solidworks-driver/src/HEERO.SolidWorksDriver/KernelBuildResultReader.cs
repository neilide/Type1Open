using System.Text.Json;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public static class KernelBuildResultReader
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public static KernelBuildResultDocument Read(string path)
    {
        var fullPath = Path.GetFullPath(path);
        if (!File.Exists(fullPath))
        {
            throw new FileNotFoundException("Kernel build result file was not found.", fullPath);
        }

        var json = File.ReadAllText(fullPath);
        var document = JsonSerializer.Deserialize<KernelBuildResultDocument>(json, JsonOptions)
            ?? throw new InvalidOperationException($"Kernel build result JSON could not be parsed: {fullPath}");

        if (!document.Success)
        {
            var errors = document.Errors.Count > 0
                ? string.Join("; ", document.Errors)
                : "Kernel build result reported success=false.";
            throw new InvalidOperationException(errors);
        }

        if (string.IsNullOrWhiteSpace(document.Step) || !File.Exists(Path.GetFullPath(document.Step)))
        {
            throw new InvalidOperationException("Kernel build result does not reference an existing STEP export.");
        }

        return document;
    }

    public static GeometryMetricsDocument? TryReadMetrics(string? metricsPath)
    {
        if (string.IsNullOrWhiteSpace(metricsPath))
        {
            return null;
        }

        var fullPath = Path.GetFullPath(metricsPath);
        if (!File.Exists(fullPath))
        {
            return null;
        }

        var json = File.ReadAllText(fullPath);
        return JsonSerializer.Deserialize<GeometryMetricsDocument>(json, JsonOptions);
    }
}
