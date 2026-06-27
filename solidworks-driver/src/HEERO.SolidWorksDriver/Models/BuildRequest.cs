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

    [JsonPropertyName("stage_stack")]
    public StageStackParameters StageStack { get; set; } = new();

    [JsonPropertyName("physical_assembly")]
    public PhysicalAssemblyParameters PhysicalAssembly { get; set; } = new();

    [JsonPropertyName("motor_section")]
    public MotorSectionParameters MotorSection { get; set; } = new();

    [JsonPropertyName("blade_attachment")]
    public BladeAttachmentParameters BladeAttachment { get; set; } = new();

    [JsonPropertyName("kernel_release")]
    public KernelReleaseSettings KernelRelease { get; set; } = new();
}

public sealed class KernelReleaseSettings
{
    [JsonPropertyName("part_basename")]
    public string PartBasename { get; set; } = "KERNEL_RELEASE_PART";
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

    [JsonPropertyName("kernel_build_result_path")]
    public string? KernelBuildResultPath { get; set; }

    [JsonPropertyName("geometry_ir_path")]
    public string? GeometryIrPath { get; set; }

    [JsonPropertyName("feature_maturity")]
    public FeatureMaturitySettings FeatureMaturity { get; set; } = new();

    [JsonPropertyName("series_rollout")]
    public SeriesRolloutSettings SeriesRollout { get; set; } = new();
}

public sealed class FeatureMaturitySettings
{
    [JsonPropertyName("integrated_root_fillet")]
    public string IntegratedRootFillet { get; set; } = "experimental";

    [JsonPropertyName("stator_vane_pattern")]
    public string StatorVanePattern { get; set; } = "single_part_proven";

    [JsonPropertyName("stator_support_ring")]
    public string StatorSupportRing { get; set; } = "experimental";
}

public sealed class SeriesRolloutSettings
{
    [JsonPropertyName("skip_experimental_features")]
    public bool SkipExperimentalFeatures { get; set; } = true;

    [JsonPropertyName("allow_experimental_feature_override")]
    public bool AllowExperimentalFeatureOverride { get; set; }

    [JsonPropertyName("representative_stage_indices")]
    public List<int> RepresentativeStageIndices { get; set; } = new() { 1, 16, 20, 24, 32 };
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

public sealed class StageStackParameters
{
    [JsonPropertyName("stage_count")]
    public int StageCount { get; set; }

    [JsonPropertyName("stage_pitch_mm")]
    public double StagePitchMm { get; set; }

    [JsonPropertyName("rotor_stator_offset_mm")]
    public double RotorStatorOffsetMm { get; set; }

    [JsonPropertyName("rows")]
    public List<StageRowParameters> Rows { get; set; } = new();
}

public sealed class StageRowParameters
{
    [JsonPropertyName("stage_index")]
    public int StageIndex { get; set; }

    [JsonPropertyName("rotor_axial_station_mm")]
    public double RotorAxialStationMm { get; set; }

    [JsonPropertyName("stator_axial_station_mm")]
    public double StatorAxialStationMm { get; set; }

    [JsonPropertyName("rotor")]
    public RotorParameters Rotor { get; set; } = new();

    [JsonPropertyName("stator")]
    public StatorParameters Stator { get; set; } = new();
}

public sealed class StatorParameters
{
    [JsonPropertyName("vane_count")]
    public int VaneCount { get; set; } = 66;

    [JsonPropertyName("hub_radius_mm")]
    public double HubRadiusMm { get; set; }

    [JsonPropertyName("tip_radius_mm")]
    public double TipRadiusMm { get; set; }

    [JsonPropertyName("casing_inner_radius_mm")]
    public double CasingInnerRadiusMm { get; set; }

    [JsonPropertyName("casing_outer_radius_mm")]
    public double CasingOuterRadiusMm { get; set; }

    [JsonPropertyName("chord_mm")]
    public double ChordMm { get; set; }

    [JsonPropertyName("thickness_mm")]
    public double ThicknessMm { get; set; }

    [JsonPropertyName("stagger_deg")]
    public double StaggerDeg { get; set; }

    [JsonPropertyName("axial_thickness_mm")]
    public double AxialThicknessMm { get; set; }
}

public sealed class PhysicalAssemblyParameters
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; }

    [JsonPropertyName("representative_start_stage_index")]
    public int RepresentativeStartStageIndex { get; set; } = 1;

    [JsonPropertyName("representative_end_stage_index")]
    public int RepresentativeEndStageIndex { get; set; }

    [JsonPropertyName("gap_stackup")]
    public AxialGapStackupParameters GapStackup { get; set; } = new();

    [JsonPropertyName("torque_path")]
    public TorquePathParameters TorquePath { get; set; } = new();

    [JsonPropertyName("rotor_module_interface")]
    public RotorModuleInterfaceParameters RotorModuleInterface { get; set; } = new();

    [JsonPropertyName("stator_carrier")]
    public StatorCarrierParameters StatorCarrier { get; set; } = new();

    [JsonPropertyName("inner_shroud")]
    public InnerShroudParameters InnerShroud { get; set; } = new();

    [JsonPropertyName("interstage_seal")]
    public InterstageSealParameters InterstageSeal { get; set; } = new();

    [JsonPropertyName("casing_placeholder")]
    public CasingPlaceholderParameters CasingPlaceholder { get; set; } = new();
}

public sealed class MotorSectionParameters
{
    [JsonPropertyName("build_scope")]
    public string BuildScope { get; set; } = "full_motor_section";

    [JsonPropertyName("stage_index")]
    public int StageIndex { get; set; } = 1;

    [JsonPropertyName("active_stack_length_mm")]
    public double ActiveStackLengthMm { get; set; } = 95.0;

    [JsonPropertyName("stage_pitch_mm")]
    public double StagePitchMm { get; set; } = 110.0;

    [JsonPropertyName("hub_outer_radius_mm")]
    public double HubOuterRadiusMm { get; set; } = 337.5;

    [JsonPropertyName("motor_outer_limit_radius_mm")]
    public double MotorOuterLimitRadiusMm { get; set; } = 302.5;

    [JsonPropertyName("stator_inner_radius_mm")]
    public double StatorInnerRadiusMm { get; set; } = 110.0;

    [JsonPropertyName("stator_outer_radius_mm")]
    public double StatorOuterRadiusMm { get; set; } = 250.0;

    [JsonPropertyName("stator_slot_count")]
    public int StatorSlotCount { get; set; } = 36;

    [JsonPropertyName("stator_yoke_outer_radius_mm")]
    public double StatorYokeOuterRadiusMm { get; set; } = 188.0;

    [JsonPropertyName("stator_tooth_tip_width_mm")]
    public double StatorToothTipWidthMm { get; set; } = 24.0;

    [JsonPropertyName("stator_tooth_stem_width_mm")]
    public double StatorToothStemWidthMm { get; set; } = 17.0;

    [JsonPropertyName("stator_tooth_shoe_width_mm")]
    public double StatorToothShoeWidthMm { get; set; } = 30.0;

    [JsonPropertyName("stator_tooth_shoe_depth_mm")]
    public double StatorToothShoeDepthMm { get; set; } = 8.0;

    [JsonPropertyName("stator_slot_opening_width_mm")]
    public double StatorSlotOpeningWidthMm { get; set; } = 9.5;

    [JsonPropertyName("slot_liner_thickness_mm")]
    public double SlotLinerThicknessMm { get; set; } = 1.0;

    [JsonPropertyName("slot_wedge_depth_mm")]
    public double SlotWedgeDepthMm { get; set; } = 5.0;

    [JsonPropertyName("slot_wedge_width_mm")]
    public double SlotWedgeWidthMm { get; set; } = 8.0;

    [JsonPropertyName("winding_pack_clearance_mm")]
    public double WindingPackClearanceMm { get; set; } = 2.0;

    [JsonPropertyName("lamination_witness_groove_count")]
    public int LaminationWitnessGrooveCount { get; set; } = 12;

    [JsonPropertyName("lamination_witness_groove_depth_mm")]
    public double LaminationWitnessGrooveDepthMm { get; set; } = 0.35;

    [JsonPropertyName("lamination_sheet_thickness_mm")]
    public double LaminationSheetThicknessMm { get; set; } = 0.35;

    [JsonPropertyName("lamination_stack_count")]
    public int LaminationStackCount { get; set; } = 0;

    [JsonPropertyName("unit_cell_tooth_count")]
    public int UnitCellToothCount { get; set; } = 3;

    [JsonPropertyName("winding_inner_radius_mm")]
    public double WindingInnerRadiusMm { get; set; } = 194.0;

    [JsonPropertyName("winding_outer_radius_mm")]
    public double WindingOuterRadiusMm { get; set; } = 244.0;

    [JsonPropertyName("rotor_inner_radius_mm")]
    public double RotorInnerRadiusMm { get; set; } = 252.0;

    [JsonPropertyName("rotor_bar_count")]
    public int RotorBarCount { get; set; } = 46;

    [JsonPropertyName("rotor_bar_outer_radius_mm")]
    public double RotorBarOuterRadiusMm { get; set; } = 278.0;

    [JsonPropertyName("rotor_bar_width_mm")]
    public double RotorBarWidthMm { get; set; } = 8.0;

    [JsonPropertyName("rotor_backiron_outer_radius_mm")]
    public double RotorBackironOuterRadiusMm { get; set; } = 292.0;

    [JsonPropertyName("retaining_sleeve_outer_radius_mm")]
    public double RetainingSleeveOuterRadiusMm { get; set; } = 300.0;

    [JsonPropertyName("end_ring_axial_each_mm")]
    public double EndRingAxialEachMm { get; set; } = 10.0;

    [JsonPropertyName("end_ring_inner_radius_mm")]
    public double EndRingInnerRadiusMm { get; set; } = 254.0;

    [JsonPropertyName("end_ring_outer_radius_mm")]
    public double EndRingOuterRadiusMm { get; set; } = 278.0;

    [JsonPropertyName("model_coils_as_solid")]
    public bool ModelCoilsAsSolid { get; set; } = true;

    [JsonPropertyName("model_laminations_as_solid")]
    public bool ModelLaminationsAsSolid { get; set; } = true;

    [JsonPropertyName("include_air_gap_reference_surfaces")]
    public bool IncludeAirGapReferenceSurfaces { get; set; } = true;

    [JsonPropertyName("include_winding_pack_solids")]
    public bool IncludeWindingPackSolids { get; set; } = true;

    [JsonPropertyName("include_rotor_bar_solids")]
    public bool IncludeRotorBarSolids { get; set; } = true;
}

public sealed class AxialGapStackupParameters
{
    [JsonPropertyName("aero_spacing_mm")]
    public double AeroSpacingMm { get; set; } = 10.0;

    [JsonPropertyName("rotor_axial_growth_mm")]
    public double RotorAxialGrowthMm { get; set; } = 0.5;

    [JsonPropertyName("stator_casing_growth_delta_mm")]
    public double StatorCasingGrowthDeltaMm { get; set; } = 0.5;

    [JsonPropertyName("rotor_axial_float_mm")]
    public double RotorAxialFloatMm { get; set; } = 1.0;

    [JsonPropertyName("dynamic_deflection_mm")]
    public double DynamicDeflectionMm { get; set; } = 0.5;

    [JsonPropertyName("manufacturing_tolerance_mm")]
    public double ManufacturingToleranceMm { get; set; } = 1.0;

    [JsonPropertyName("inspection_margin_mm")]
    public double InspectionMarginMm { get; set; } = 1.5;

    [JsonPropertyName("provisional_required_cold_gap_mm")]
    public double ProvisionalRequiredColdGapMm { get; set; } = 15.0;

    [JsonIgnore]
    public double CalculatedRequiredColdGapMm =>
        AeroSpacingMm +
        RotorAxialGrowthMm +
        StatorCasingGrowthDeltaMm +
        RotorAxialFloatMm +
        DynamicDeflectionMm +
        ManufacturingToleranceMm +
        InspectionMarginMm;
}

public sealed class TorquePathParameters
{
    [JsonPropertyName("central_diameter_mm")]
    public double CentralDiameterMm { get; set; } = 250.0;

    [JsonPropertyName("module_body_outer_radius_mm")]
    public double ModuleBodyOuterRadiusMm { get; set; } = 300.0;

    [JsonPropertyName("module_margin_mm")]
    public double ModuleMarginMm { get; set; } = 25.0;
}

public sealed class RotorModuleInterfaceParameters
{
    [JsonPropertyName("pilot_outer_radius_mm")]
    public double PilotOuterRadiusMm { get; set; } = 170.0;

    [JsonPropertyName("pilot_axial_depth_mm")]
    public double PilotAxialDepthMm { get; set; } = 18.0;

    [JsonPropertyName("face_coupling_outer_radius_mm")]
    public double FaceCouplingOuterRadiusMm { get; set; } = 235.0;

    [JsonPropertyName("face_coupling_axial_depth_mm")]
    public double FaceCouplingAxialDepthMm { get; set; } = 12.0;
}

public sealed class StatorCarrierParameters
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = true;

    [JsonPropertyName("anti_rotation_placeholder_count")]
    public int AntiRotationPlaceholderCount { get; set; } = 4;

    [JsonPropertyName("carrier_extra_radial_mm")]
    public double CarrierExtraRadialMm { get; set; } = 8.0;
}

public sealed class InnerShroudParameters
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = true;

    [JsonPropertyName("inner_radius_mm")]
    public double InnerRadiusMm { get; set; } = 275.0;

    [JsonPropertyName("outer_clearance_to_stator_hub_mm")]
    public double OuterClearanceToStatorHubMm { get; set; } = 1.5;

    [JsonPropertyName("axial_depth_mm")]
    public double AxialDepthMm { get; set; } = 26.0;
}

public sealed class InterstageSealParameters
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = true;

    [JsonPropertyName("seal_land_outer_radius_mm")]
    public double SealLandOuterRadiusMm { get; set; } = 292.0;

    [JsonPropertyName("seal_land_axial_depth_mm")]
    public double SealLandAxialDepthMm { get; set; } = 10.0;

    [JsonPropertyName("stationary_seal_outer_radius_mm")]
    public double StationarySealOuterRadiusMm { get; set; } = 310.0;

    [JsonPropertyName("stationary_seal_axial_depth_mm")]
    public double StationarySealAxialDepthMm { get; set; } = 8.0;
}

public sealed class CasingPlaceholderParameters
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = true;

    [JsonPropertyName("split_line_marker_count")]
    public int SplitLineMarkerCount { get; set; } = 2;

    [JsonPropertyName("service_access_marker_radius_mm")]
    public double ServiceAccessMarkerRadiusMm { get; set; } = 520.0;
}
