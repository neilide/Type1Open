using System.Text.Json.Serialization;

namespace HEERO.SolidWorksDriver.Models;

public sealed class BuildResult
{
    [JsonPropertyName("success")]
    public bool Success { get; set; }

    [JsonPropertyName("native_part")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? NativePart { get; set; }

    [JsonPropertyName("rotor_part")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? RotorPart { get; set; }

    [JsonPropertyName("blade_part")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? BladePart { get; set; }

    [JsonPropertyName("assembly")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Assembly { get; set; }

    [JsonPropertyName("parasolid")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Parasolid { get; set; }

    [JsonPropertyName("stl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? Stl { get; set; }

    [JsonPropertyName("printer_part")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PrinterPart { get; set; }

    [JsonPropertyName("printer_stl")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? PrinterStl { get; set; }

    [JsonPropertyName("design_justification")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? DesignJustification { get; set; }

    [JsonPropertyName("cad_validation_report")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? CadValidationReport { get; set; }

    [JsonPropertyName("cad_learning_notes")]
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public string? CadLearningNotes { get; set; }

    [JsonPropertyName("warnings")]
    public List<string> Warnings { get; set; } = new();

    [JsonPropertyName("errors")]
    public List<string> Errors { get; set; } = new();
}
