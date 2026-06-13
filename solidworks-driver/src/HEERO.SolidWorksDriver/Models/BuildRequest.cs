using System.Text.Json.Serialization;

namespace HEERO.SolidWorksDriver.Models;

public sealed class BuildRequest
{
    [JsonPropertyName("project_name")]
    public string ProjectName { get; set; } = "HEERO_Test_Rotor";

    [JsonPropertyName("machine_type")]
    public string MachineType { get; set; } = "axial_compressor";

    [JsonPropertyName("units")]
    public UnitSettings Units { get; set; } = new();

    [JsonPropertyName("solidworks")]
    public SolidWorksSettings SolidWorks { get; set; } = new();

    [JsonPropertyName("cad_construction")]
    public CadConstructionSettings CadConstruction { get; set; } = new();

    [JsonPropertyName("rotor")]
    public RotorParameters Rotor { get; set; } = new();

    [JsonPropertyName("blade_attachment")]
    public BladeAttachmentParameters BladeAttachment { get; set; } = new();
}

public sealed class UnitSettings
{
    [JsonPropertyName("length")]
    public string Length { get; set; } = "mm";

    [JsonPropertyName("angle")]
    public string Angle { get; set; } = "deg";
}

public sealed class SolidWorksSettings
{
    [JsonPropertyName("visible")]
    public bool Visible { get; set; } = true;

    [JsonPropertyName("save_native")]
    public bool SaveNative { get; set; } = true;

    [JsonPropertyName("export_parasolid")]
    public bool ExportParasolid { get; set; } = true;

    [JsonPropertyName("output_directory")]
    public string OutputDirectory { get; set; } = "C:/HEERO_TurboForge/output";
}

public sealed class CadConstructionSettings
{
    [JsonPropertyName("mode")]
    public string Mode { get; set; } = "separate_blade_assembly";
}

public sealed class RotorParameters
{
    [JsonPropertyName("stage_index")]
    public int StageIndex { get; set; } = 1;

    [JsonPropertyName("blade_count")]
    public int BladeCount { get; set; } = 54;

    [JsonPropertyName("hub_radius_mm")]
    public double HubRadiusMm { get; set; } = 420;

    [JsonPropertyName("tip_radius_mm")]
    public double TipRadiusMm { get; set; } = 620;

    [JsonPropertyName("disk_thickness_mm")]
    public double DiskThicknessMm { get; set; } = 90;

    [JsonPropertyName("shaft_bore_radius_mm")]
    public double ShaftBoreRadiusMm { get; set; } = 120;

    [JsonPropertyName("blade")]
    public BladeParameters Blade { get; set; } = new();
}

public sealed class BladeParameters
{
    [JsonPropertyName("root_chord_mm")]
    public double RootChordMm { get; set; } = 85;

    [JsonPropertyName("tip_chord_mm")]
    public double TipChordMm { get; set; } = 62;

    [JsonPropertyName("root_thickness_mm")]
    public double RootThicknessMm { get; set; } = 10;

    [JsonPropertyName("tip_thickness_mm")]
    public double TipThicknessMm { get; set; } = 4;

    [JsonPropertyName("root_stagger_deg")]
    public double RootStaggerDeg { get; set; } = 35;

    [JsonPropertyName("tip_stagger_deg")]
    public double TipStaggerDeg { get; set; } = 63;

    [JsonPropertyName("sweep_mm")]
    public double SweepMm { get; set; }

    [JsonPropertyName("lean_deg")]
    public double LeanDeg { get; set; }

    [JsonPropertyName("root_fillet_mm")]
    public double RootFilletMm { get; set; } = 5;

    [JsonPropertyName("tip_clearance_mm")]
    public double TipClearanceMm { get; set; } = 3;
}

public sealed class BladeAttachmentParameters
{
    [JsonPropertyName("dovetail_depth_mm")]
    public double DovetailDepthMm { get; set; } = 28;

    [JsonPropertyName("dovetail_neck_width_mm")]
    public double DovetailNeckWidthMm { get; set; } = 18;

    [JsonPropertyName("dovetail_base_width_mm")]
    public double DovetailBaseWidthMm { get; set; } = 34;

    [JsonPropertyName("socket_clearance_mm")]
    public double SocketClearanceMm { get; set; } = 1.5;
}
