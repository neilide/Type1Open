using System.Text.Json.Serialization;

namespace HEERO.SolidWorksDriver.Models;

public sealed class KernelBuildResultDocument
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    [JsonPropertyName("part_id")]
    public string? PartId { get; set; }

    [JsonPropertyName("geometry_ir")]
    public string? GeometryIr { get; set; }

    [JsonPropertyName("output_directory")]
    public string? OutputDirectory { get; set; }

    [JsonPropertyName("step")]
    public string? Step { get; set; }

    [JsonPropertyName("stl")]
    public string? Stl { get; set; }

    [JsonPropertyName("preview")]
    public string? Preview { get; set; }

    [JsonPropertyName("metrics")]
    public string? Metrics { get; set; }

    [JsonPropertyName("geometry_checks")]
    public string? GeometryChecks { get; set; }

    [JsonPropertyName("geometry_checks_passed")]
    public bool? GeometryChecksPassed { get; set; }

    [JsonPropertyName("geometry_checks_blocking_passed")]
    public bool? GeometryChecksBlockingPassed { get; set; }

    [JsonPropertyName("mass_kg")]
    public double? MassKg { get; set; }

    [JsonPropertyName("warnings")]
    public List<string> Warnings { get; set; } = new();

    [JsonPropertyName("errors")]
    public List<string> Errors { get; set; } = new();
}

public sealed class GeometryMetricsDocument
{
    [JsonPropertyName("schemaVersion")]
    public string? SchemaVersion { get; set; }

    [JsonPropertyName("partId")]
    public string? PartId { get; set; }

    [JsonPropertyName("massKg")]
    public double MassKg { get; set; }

    [JsonPropertyName("volumeMm3")]
    public double VolumeMm3 { get; set; }

    [JsonPropertyName("slotCount")]
    public int? SlotCount { get; set; }

    [JsonPropertyName("boundingBoxMm")]
    public GeometryBoundingBoxDocument? BoundingBoxMm { get; set; }

    [JsonPropertyName("warnings")]
    public List<string> Warnings { get; set; } = new();
}

public sealed class GeometryBoundingBoxDocument
{
    [JsonPropertyName("xMin")]
    public double XMin { get; set; }

    [JsonPropertyName("xMax")]
    public double XMax { get; set; }

    [JsonPropertyName("yMin")]
    public double YMin { get; set; }

    [JsonPropertyName("yMax")]
    public double YMax { get; set; }

    [JsonPropertyName("zMin")]
    public double ZMin { get; set; }

    [JsonPropertyName("zMax")]
    public double ZMax { get; set; }
}

public sealed class KernelGeometryReleaseOutputs
{
    public KernelGeometryReleaseOutputs(
        string nativePartPath,
        string? parasolidPath,
        string? stlPath,
        KernelBuildResultDocument kernelBuildResult,
        GeometryMetricsDocument? kernelMetrics)
    {
        NativePartPath = nativePartPath;
        ParasolidPath = parasolidPath;
        StlPath = stlPath;
        KernelBuildResult = kernelBuildResult;
        KernelMetrics = kernelMetrics;
    }

    public string NativePartPath { get; }

    public string? ParasolidPath { get; }

    public string? StlPath { get; }

    public KernelBuildResultDocument KernelBuildResult { get; }

    public GeometryMetricsDocument? KernelMetrics { get; }
}
