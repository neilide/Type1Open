using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public static class RequestValidator
{
    public static DerivedRotorParameters CalculateDerivedParameters(BuildRequest request)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;
        var meanChord = (blade.RootChordMm + blade.TipChordMm) / 2.0;
        var meanRadius = (rotor.TipRadiusMm + rotor.HubRadiusMm) / 2.0;
        var bladePitch = 2.0 * Math.PI * meanRadius / rotor.BladeCount;

        return new DerivedRotorParameters
        {
            BladeHeightMm = rotor.TipRadiusMm - rotor.HubRadiusMm,
            MeanRadiusMm = meanRadius,
            AnnulusAreaMm2 = Math.PI * (Math.Pow(rotor.TipRadiusMm, 2) - Math.Pow(rotor.HubRadiusMm, 2)),
            BladePitchAtMeanRadiusMm = bladePitch,
            MeanChordMm = meanChord,
            SolidityEstimate = meanChord / bladePitch,
            TwistDeg = blade.TipStaggerDeg - blade.RootStaggerDeg
        };
    }

    public static bool TryValidate(BuildRequest request, out DerivedRotorParameters? derived, out List<string> errors, out List<string> warnings)
    {
        errors = new List<string>();
        warnings = new List<string>();
        derived = null;

        if (string.IsNullOrWhiteSpace(request.ProjectName))
        {
            errors.Add("Project name is required.");
        }

        if (request.MachineType != "axial_compressor")
        {
            errors.Add("V1 only supports machine_type axial_compressor.");
        }

        if (request.Units.Length != "mm" || request.Units.Angle != "deg")
        {
            errors.Add("Units must be millimeters and degrees.");
        }

        if (string.IsNullOrWhiteSpace(request.SolidWorks.OutputDirectory))
        {
            errors.Add("SolidWorks output_directory is required.");
        }

        var isIntegratedBlisk = request.CadConstruction.Mode == "integrated_blisk";
        var isStackAssembly = request.CadConstruction.Mode == "compressor_stack_assembly";
        var usesDovetailAttachment = request.CadConstruction.Mode == "separate_blade_assembly";
        if (request.CadConstruction.Mode is not "separate_blade_assembly" and not "integrated_blisk" and not "compressor_stack_assembly" and not "cassette_motor_section" and not "kernel_geometry_release")
        {
            errors.Add("cad_construction.mode must be separate_blade_assembly, integrated_blisk, compressor_stack_assembly, cassette_motor_section, or kernel_geometry_release.");
        }
        ValidateCadConstruction(request.CadConstruction, request.StageStack, errors, warnings);
        if (request.CadConstruction.Mode == "kernel_geometry_release")
        {
            ValidateKernelGeometryRelease(request, errors, warnings);
            derived = CalculateDerivedParameters(request);
            return errors.Count == 0;
        }
        var isMotorSection = request.CadConstruction.Mode == "cassette_motor_section";

        if (request.Rotor.StageIndex < 1)
        {
            errors.Add("Stage index must be at least 1.");
        }

        if (request.Rotor.BladeCount < 3)
        {
            errors.Add("Blade count must be at least 3.");
        }

        RequirePositive(errors, "Hub radius", request.Rotor.HubRadiusMm);
        RequirePositive(errors, "Tip radius", request.Rotor.TipRadiusMm);
        RequirePositive(errors, "Disk thickness", request.Rotor.DiskThicknessMm);
        RequireNonNegative(errors, "Shaft bore radius", request.Rotor.ShaftBoreRadiusMm);
        RequirePositive(errors, "Root chord", request.Rotor.Blade.RootChordMm);
        RequirePositive(errors, "Tip chord", request.Rotor.Blade.TipChordMm);
        RequirePositive(errors, "Root thickness", request.Rotor.Blade.RootThicknessMm);
        RequirePositive(errors, "Tip thickness", request.Rotor.Blade.TipThicknessMm);
        RequireNonNegative(errors, "Root fillet", request.Rotor.Blade.RootFilletMm);
        RequireNonNegative(errors, "Tip clearance", request.Rotor.Blade.TipClearanceMm);
        if (usesDovetailAttachment)
        {
            RequirePositive(errors, "Dovetail depth", request.BladeAttachment.DovetailDepthMm);
            RequirePositive(errors, "Dovetail neck width", request.BladeAttachment.DovetailNeckWidthMm);
            RequirePositive(errors, "Dovetail base width", request.BladeAttachment.DovetailBaseWidthMm);
            RequireNonNegative(errors, "Socket clearance", request.BladeAttachment.SocketClearanceMm);
        }

        if (isStackAssembly)
        {
            ValidateStageStack(request.StageStack, errors);
            ValidatePhysicalAssembly(request, errors, warnings);
        }

        if (isMotorSection)
        {
            ValidateMotorSection(request.MotorSection, errors, warnings);
            if (request.MotorSection.BuildScope == "stator_lamination_sheet")
            {
                errors.Add(
                    "cassette_motor_section with motor_section.build_scope=stator_lamination_sheet is deprecated. " +
                    "Build the full lamination stack with `turboforge geometry build` and release using cad_construction.mode=kernel_geometry_release.");
            }
        }

        if (request.Rotor.TipRadiusMm <= request.Rotor.HubRadiusMm)
        {
            errors.Add("Tip radius must be greater than hub radius.");
        }

        if (request.Rotor.ShaftBoreRadiusMm >= request.Rotor.HubRadiusMm)
        {
            errors.Add("Shaft bore radius must be smaller than hub radius.");
        }

        if (request.Rotor.Blade.RootThicknessMm >= request.Rotor.Blade.RootChordMm)
        {
            errors.Add("Root thickness must be less than root chord.");
        }

        if (request.Rotor.Blade.TipThicknessMm >= request.Rotor.Blade.TipChordMm)
        {
            errors.Add("Tip thickness must be less than tip chord.");
        }

        if (usesDovetailAttachment && request.BladeAttachment.DovetailBaseWidthMm <= request.BladeAttachment.DovetailNeckWidthMm)
        {
            errors.Add("Dovetail base width must be greater than dovetail neck width.");
        }

        if (Math.Abs(request.Rotor.Blade.RootStaggerDeg) > 90)
        {
            errors.Add("Root stagger must be between -90 and 90 degrees.");
        }

        if (Math.Abs(request.Rotor.Blade.TipStaggerDeg) > 90)
        {
            errors.Add("Tip stagger must be between -90 and 90 degrees.");
        }

        if (Math.Abs(request.Rotor.Blade.LeanDeg) > 45)
        {
            errors.Add("Lean must be between -45 and 45 degrees for V1.");
        }

        if (errors.Count > 0)
        {
            return false;
        }

        derived = CalculateDerivedParameters(request);
        if (usesDovetailAttachment)
        {
            var hubSocketPitchMm = 2.0 * Math.PI * request.Rotor.HubRadiusMm / request.Rotor.BladeCount;
            var socketOpeningMm = request.BladeAttachment.DovetailBaseWidthMm + request.BladeAttachment.SocketClearanceMm;
            if (socketOpeningMm > hubSocketPitchMm * 0.85)
            {
                warnings.Add("Dovetail socket opening consumes most of the hub pitch; lands between sockets may be too thin to print cleanly.");
            }
        }
        else
        {
            warnings.Add(isStackAssembly
                ? "Compressor stack assembly mode selected; dovetail socket fit checks are intentionally bypassed for integrated blisk rotor rows."
                : isMotorSection
                    ? "Cassette motor section mode selected; rotor blade and dovetail checks are not used for the simplified motor solids."
                    : "Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.");
        }

        if (!isMotorSection && derived.SolidityEstimate < 0.7)
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Blades may be sparse.");
        }
        else if (!isMotorSection && derived.SolidityEstimate > 2.0)
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Blades may be overcrowded.");
        }
        else if (!isMotorSection)
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Looks reasonable for first-pass geometry.");
        }

        if (Math.Abs(derived.TwistDeg) > 70)
        {
            warnings.Add($"Twist magnitude is {Math.Abs(derived.TwistDeg):0.0} degrees. First-pass loft may be aggressive.");
        }

        return true;
    }

    private static void RequirePositive(List<string> errors, string label, double value)
    {
        if (!double.IsFinite(value) || value <= 0)
        {
            errors.Add($"{label} must be a positive number.");
        }
    }

    private static void RequireNonNegative(List<string> errors, string label, double value)
    {
        if (!double.IsFinite(value) || value < 0)
        {
            errors.Add($"{label} must be zero or greater.");
        }
    }

    private static void ValidateKernelGeometryRelease(
        BuildRequest request,
        List<string> errors,
        List<string> warnings)
    {
        if (string.IsNullOrWhiteSpace(request.CadConstruction.KernelBuildResultPath))
        {
            errors.Add("cad_construction.kernel_build_result_path is required when mode is kernel_geometry_release.");
            return;
        }

        var kernelResultPath = Path.GetFullPath(request.CadConstruction.KernelBuildResultPath);
        if (!File.Exists(kernelResultPath))
        {
            errors.Add($"Kernel build result file was not found: {kernelResultPath}");
            return;
        }

        try
        {
            KernelBuildResultReader.Read(kernelResultPath);
        }
        catch (Exception ex)
        {
            errors.Add(ex.Message);
        }

        if (!string.IsNullOrWhiteSpace(request.CadConstruction.GeometryIrPath)
            && !File.Exists(Path.GetFullPath(request.CadConstruction.GeometryIrPath)))
        {
            warnings.Add($"Geometry IR path was recorded but not found: {request.CadConstruction.GeometryIrPath}");
        }

        if (string.IsNullOrWhiteSpace(request.KernelRelease.PartBasename))
        {
            errors.Add("kernel_release.part_basename is required when mode is kernel_geometry_release.");
        }
    }

    private static void ValidateCadConstruction(
        CadConstructionSettings settings,
        StageStackParameters stack,
        List<string> errors,
        List<string> warnings)
    {
        ValidateMaturity(settings.FeatureMaturity.IntegratedRootFillet, "cad_construction.feature_maturity.integrated_root_fillet", errors);
        ValidateMaturity(settings.FeatureMaturity.StatorVanePattern, "cad_construction.feature_maturity.stator_vane_pattern", errors);
        ValidateMaturity(settings.FeatureMaturity.StatorSupportRing, "cad_construction.feature_maturity.stator_support_ring", errors);

        if (settings.Mode == "compressor_stack_assembly" && stack.StageCount > 1)
        {
            var representatives = settings.SeriesRollout.RepresentativeStageIndices
                .Distinct()
                .OrderBy(stage => stage)
                .ToArray();
            if (representatives.Length == 0)
            {
                errors.Add("cad_construction.series_rollout.representative_stage_indices must include early, middle, transition, and late stages before full stack rollout.");
            }

            foreach (var stageIndex in representatives)
            {
                if (stageIndex < 1 || stageIndex > stack.StageCount)
                {
                    errors.Add($"cad_construction.series_rollout.representative_stage_indices contains {stageIndex}, which is outside stage range 1-{stack.StageCount}.");
                }
            }

            if (!representatives.Contains(1) || !representatives.Contains(stack.StageCount))
            {
                errors.Add("cad_construction.series_rollout.representative_stage_indices must include the first and final stages.");
            }

            if (settings.SeriesRollout.SkipExperimentalFeatures &&
                !settings.SeriesRollout.AllowExperimentalFeatureOverride &&
                !IsSeriesProvenMaturity(settings.FeatureMaturity.IntegratedRootFillet))
            {
                warnings.Add($"Integrated root fillet maturity is '{settings.FeatureMaturity.IntegratedRootFillet}'; root fillets will be skipped during full stack rollout.");
            }
        }
    }

    private static void ValidateMotorSection(MotorSectionParameters section, List<string> errors, List<string> warnings)
    {
        if (section.StageIndex < 1)
        {
            errors.Add("motor_section.stage_index must be at least 1.");
        }

        if (section.BuildScope is not "full_motor_section" and not "stator_unit_cell" and not "stator_lamination_sheet" and not "stator_lamination_stack")
        {
            errors.Add("motor_section.build_scope must be full_motor_section, stator_unit_cell, stator_lamination_sheet, or stator_lamination_stack.");
        }

        RequirePositive(errors, "motor_section.active_stack_length_mm", section.ActiveStackLengthMm);
        RequirePositive(errors, "motor_section.stage_pitch_mm", section.StagePitchMm);
        RequirePositive(errors, "motor_section.hub_outer_radius_mm", section.HubOuterRadiusMm);
        RequirePositive(errors, "motor_section.motor_outer_limit_radius_mm", section.MotorOuterLimitRadiusMm);
        RequirePositive(errors, "motor_section.stator_inner_radius_mm", section.StatorInnerRadiusMm);
        RequirePositive(errors, "motor_section.stator_outer_radius_mm", section.StatorOuterRadiusMm);
        RequirePositive(errors, "motor_section.stator_yoke_outer_radius_mm", section.StatorYokeOuterRadiusMm);
        RequirePositive(errors, "motor_section.stator_tooth_tip_width_mm", section.StatorToothTipWidthMm);
        RequirePositive(errors, "motor_section.stator_tooth_stem_width_mm", section.StatorToothStemWidthMm);
        RequirePositive(errors, "motor_section.stator_tooth_shoe_width_mm", section.StatorToothShoeWidthMm);
        RequirePositive(errors, "motor_section.stator_tooth_shoe_depth_mm", section.StatorToothShoeDepthMm);
        RequirePositive(errors, "motor_section.stator_slot_opening_width_mm", section.StatorSlotOpeningWidthMm);
        RequireNonNegative(errors, "motor_section.slot_liner_thickness_mm", section.SlotLinerThicknessMm);
        RequireNonNegative(errors, "motor_section.slot_wedge_depth_mm", section.SlotWedgeDepthMm);
        RequireNonNegative(errors, "motor_section.slot_wedge_width_mm", section.SlotWedgeWidthMm);
        RequireNonNegative(errors, "motor_section.winding_pack_clearance_mm", section.WindingPackClearanceMm);
        RequireNonNegative(errors, "motor_section.lamination_witness_groove_depth_mm", section.LaminationWitnessGrooveDepthMm);
        RequirePositive(errors, "motor_section.lamination_sheet_thickness_mm", section.LaminationSheetThicknessMm);
        if (section.LaminationStackCount < 0 || section.LaminationStackCount > 96)
        {
            errors.Add("motor_section.lamination_stack_count must be between 0 and 96; 0 selects an auto count from stack length and sheet thickness.");
        }

        if (section.UnitCellToothCount < 2 || section.UnitCellToothCount > 9)
        {
            errors.Add("motor_section.unit_cell_tooth_count must be between 2 and 9 for the review coupon.");
        }

        RequirePositive(errors, "motor_section.winding_inner_radius_mm", section.WindingInnerRadiusMm);
        RequirePositive(errors, "motor_section.winding_outer_radius_mm", section.WindingOuterRadiusMm);
        RequirePositive(errors, "motor_section.rotor_inner_radius_mm", section.RotorInnerRadiusMm);
        RequirePositive(errors, "motor_section.rotor_bar_outer_radius_mm", section.RotorBarOuterRadiusMm);
        RequirePositive(errors, "motor_section.rotor_bar_width_mm", section.RotorBarWidthMm);
        RequirePositive(errors, "motor_section.rotor_backiron_outer_radius_mm", section.RotorBackironOuterRadiusMm);
        RequirePositive(errors, "motor_section.retaining_sleeve_outer_radius_mm", section.RetainingSleeveOuterRadiusMm);
        RequireNonNegative(errors, "motor_section.end_ring_axial_each_mm", section.EndRingAxialEachMm);
        RequirePositive(errors, "motor_section.end_ring_inner_radius_mm", section.EndRingInnerRadiusMm);
        RequirePositive(errors, "motor_section.end_ring_outer_radius_mm", section.EndRingOuterRadiusMm);

        if (section.StatorSlotCount < 6 || section.StatorSlotCount % 6 != 0)
        {
            errors.Add("motor_section.stator_slot_count must be at least 6 and divisible by 6 for a 3-phase, 2-pole integer-slot layout.");
        }

        if (section.RotorBarCount < 12)
        {
            errors.Add("motor_section.rotor_bar_count must be at least 12.");
        }

        if (!section.ModelCoilsAsSolid)
        {
            errors.Add("motor_section.model_coils_as_solid must remain true; detailed coil-by-coil CAD is intentionally blocked.");
        }

        if (!section.ModelLaminationsAsSolid)
        {
            errors.Add("motor_section.model_laminations_as_solid must remain true; detailed lamination-stack CAD is intentionally blocked.");
        }

        if (section.StagePitchMm < section.ActiveStackLengthMm)
        {
            errors.Add("motor_section.stage_pitch_mm must be greater than or equal to active_stack_length_mm.");
        }

        if (section.StatorOuterRadiusMm <= section.StatorInnerRadiusMm)
        {
            errors.Add("motor_section.stator_outer_radius_mm must be greater than stator_inner_radius_mm.");
        }

        if (section.StatorYokeOuterRadiusMm <= section.StatorInnerRadiusMm ||
            section.StatorYokeOuterRadiusMm >= section.StatorOuterRadiusMm)
        {
            errors.Add("motor_section.stator_yoke_outer_radius_mm must sit between stator_inner_radius_mm and stator_outer_radius_mm.");
        }

        if (section.WindingInnerRadiusMm <= section.StatorYokeOuterRadiusMm ||
            section.WindingOuterRadiusMm <= section.WindingInnerRadiusMm ||
            section.WindingOuterRadiusMm >= section.StatorOuterRadiusMm)
        {
            errors.Add("motor_section winding radii must sit inside the stator slot volume between the yoke and tooth tips.");
        }

        if (section.StatorSlotCount > 0)
        {
            var slotPitchOuterMm = 2.0 * Math.PI * section.StatorOuterRadiusMm / section.StatorSlotCount;
            if (section.StatorToothTipWidthMm >= slotPitchOuterMm * 0.9)
            {
                errors.Add("motor_section.stator_tooth_tip_width_mm leaves too little slot opening at the stator outer radius.");
            }

            if (section.StatorToothStemWidthMm >= slotPitchOuterMm * 0.75)
            {
                errors.Add("motor_section.stator_tooth_stem_width_mm leaves too little winding slot area.");
            }

            if (section.StatorToothShoeWidthMm <= section.StatorToothStemWidthMm)
            {
                errors.Add("motor_section.stator_tooth_shoe_width_mm must be greater than stator_tooth_stem_width_mm so the air-gap face reads as a tooth shoe.");
            }

            if (section.StatorToothShoeWidthMm >= slotPitchOuterMm * 0.9)
            {
                errors.Add("motor_section.stator_tooth_shoe_width_mm leaves too little slot opening between adjacent shoes.");
            }

            if (section.StatorSlotOpeningWidthMm >= slotPitchOuterMm - section.StatorToothStemWidthMm)
            {
                errors.Add("motor_section.stator_slot_opening_width_mm must be narrower than the main slot body.");
            }
        }

        var slotRadialDepthMm = section.StatorOuterRadiusMm - section.StatorYokeOuterRadiusMm;
        if (section.StatorToothShoeDepthMm >= slotRadialDepthMm * 0.5)
        {
            errors.Add("motor_section.stator_tooth_shoe_depth_mm consumes too much of the slot radial depth.");
        }

        if (section.SlotWedgeDepthMm + section.StatorToothShoeDepthMm >= slotRadialDepthMm * 0.65)
        {
            errors.Add("motor_section slot wedge plus tooth shoe depth leaves too little winding-pack depth.");
        }

        if (section.SlotLinerThicknessMm * 2.0 >= section.StatorSlotOpeningWidthMm)
        {
            errors.Add("motor_section.slot_liner_thickness_mm closes the slot opening.");
        }

        if (section.SlotWedgeWidthMm > section.StatorSlotOpeningWidthMm)
        {
            errors.Add("motor_section.slot_wedge_width_mm must fit inside stator_slot_opening_width_mm.");
        }

        if (section.LaminationWitnessGrooveCount < 0 || section.LaminationWitnessGrooveCount > 48)
        {
            errors.Add("motor_section.lamination_witness_groove_count must be between 0 and 48.");
        }

        if (section.RotorInnerRadiusMm <= section.StatorOuterRadiusMm)
        {
            errors.Add("motor_section.rotor_inner_radius_mm must be greater than stator_outer_radius_mm to preserve the air gap.");
        }

        if (section.RotorBarOuterRadiusMm <= section.RotorInnerRadiusMm)
        {
            errors.Add("motor_section.rotor_bar_outer_radius_mm must be greater than rotor_inner_radius_mm.");
        }

        if (section.RotorBackironOuterRadiusMm <= section.RotorInnerRadiusMm)
        {
            errors.Add("motor_section.rotor_backiron_outer_radius_mm must be greater than rotor_inner_radius_mm.");
        }

        if (section.RotorBackironOuterRadiusMm <= section.RotorBarOuterRadiusMm)
        {
            errors.Add("motor_section.rotor_backiron_outer_radius_mm must be greater than rotor_bar_outer_radius_mm.");
        }

        if (section.RetainingSleeveOuterRadiusMm <= section.RotorBackironOuterRadiusMm)
        {
            errors.Add("motor_section.retaining_sleeve_outer_radius_mm must be greater than rotor_backiron_outer_radius_mm.");
        }

        if (section.EndRingInnerRadiusMm < section.RotorInnerRadiusMm ||
            section.EndRingOuterRadiusMm > section.RotorBarOuterRadiusMm ||
            section.EndRingOuterRadiusMm <= section.EndRingInnerRadiusMm)
        {
            errors.Add("motor_section end-ring radii must overlap the rotor-bar radial band.");
        }

        if (section.RotorBarCount > 0)
        {
            var barMeanRadiusMm = (section.RotorInnerRadiusMm + section.RotorBarOuterRadiusMm) / 2.0;
            var barPitchMm = 2.0 * Math.PI * barMeanRadiusMm / section.RotorBarCount;
            if (section.RotorBarWidthMm >= barPitchMm * 0.8)
            {
                errors.Add("motor_section.rotor_bar_width_mm leaves too little rotor iron between cage bars.");
            }
        }

        if (section.MotorOuterLimitRadiusMm <= section.RetainingSleeveOuterRadiusMm)
        {
            errors.Add("motor_section.motor_outer_limit_radius_mm must be greater than retaining_sleeve_outer_radius_mm.");
        }

        if (section.HubOuterRadiusMm <= section.MotorOuterLimitRadiusMm)
        {
            errors.Add("motor_section.hub_outer_radius_mm must be greater than motor_outer_limit_radius_mm.");
        }

        if (section.BuildScope == "stator_unit_cell")
        {
            warnings.Add("Cassette motor section build_scope=stator_unit_cell; generating a spec-driven lamination-sheet and slot-coil review assembly from motor_section JSON.");
        }
        else if (section.BuildScope == "stator_lamination_sheet")
        {
            warnings.Add(
                "motor_section.build_scope=stator_lamination_sheet is retained for kernel_geometry_release requests only; " +
                "cassette_motor_section COM lamination generation is deprecated.");
        }
        else if (section.BuildScope == "stator_lamination_stack")
        {
            warnings.Add(
                "motor_section.build_scope=stator_lamination_stack; release the kernel-built full active-stack lamination before other motor components.");
        }
        else
        {
            warnings.Add($"Cassette motor section CAD uses {section.StatorSlotCount} simplified stator teeth/slot-fill solids and {section.RotorBarCount} simplified squirrel-cage bars; individual wires and lamination sheets remain blocked.");
            warnings.Add($"Cassette motor section radial air gap is {section.RotorInnerRadiusMm - section.StatorOuterRadiusMm:0.###} mm.");
        }
    }

    private static void ValidateMaturity(string maturity, string label, List<string> errors)
    {
        if (!IsKnownMaturity(maturity))
        {
            errors.Add($"{label} must be experimental, single_part_proven, series_proven, or production_ready.");
        }
    }

    private static bool IsKnownMaturity(string maturity)
    {
        return maturity.Equals("experimental", StringComparison.OrdinalIgnoreCase) ||
               maturity.Equals("single_part_proven", StringComparison.OrdinalIgnoreCase) ||
               maturity.Equals("series_proven", StringComparison.OrdinalIgnoreCase) ||
               maturity.Equals("production_ready", StringComparison.OrdinalIgnoreCase);
    }

    private static bool IsSeriesProvenMaturity(string maturity)
    {
        return maturity.Equals("series_proven", StringComparison.OrdinalIgnoreCase) ||
               maturity.Equals("production_ready", StringComparison.OrdinalIgnoreCase);
    }

    private static void ValidateStageStack(StageStackParameters stack, List<string> errors)
    {
        if (stack.StageCount < 1)
        {
            errors.Add("stage_stack.stage_count must be at least 1 for compressor_stack_assembly mode.");
        }

        RequirePositive(errors, "Stage pitch", stack.StagePitchMm);
        RequirePositive(errors, "Rotor-stator offset", stack.RotorStatorOffsetMm);

        if (stack.Rows.Count == 0)
        {
            errors.Add("stage_stack.rows must contain at least one stage row for compressor_stack_assembly mode.");
            return;
        }

        if (stack.StageCount != 0 && stack.Rows.Count != stack.StageCount)
        {
            errors.Add($"stage_stack.stage_count is {stack.StageCount}, but {stack.Rows.Count} row(s) were provided.");
        }

        foreach (var row in stack.Rows)
        {
            var prefix = $"stage_stack.rows[{row.StageIndex:00}]";
            if (row.StageIndex < 1)
            {
                errors.Add($"{prefix}.stage_index must be at least 1.");
            }

            RequireNonNegative(errors, $"{prefix}.rotor_axial_station_mm", row.RotorAxialStationMm);
            RequireNonNegative(errors, $"{prefix}.stator_axial_station_mm", row.StatorAxialStationMm);
            ValidateRotor(row.Rotor, errors, $"{prefix}.rotor");
            ValidateStator(row.Stator, errors, $"{prefix}.stator");
        }
    }

    private static void ValidateRotor(RotorParameters rotor, List<string> errors, string prefix)
    {
        if (rotor.StageIndex < 1)
        {
            errors.Add($"{prefix}.stage_index must be at least 1.");
        }

        if (rotor.BladeCount < 3)
        {
            errors.Add($"{prefix}.blade_count must be at least 3.");
        }

        RequirePositive(errors, $"{prefix}.hub_radius_mm", rotor.HubRadiusMm);
        RequirePositive(errors, $"{prefix}.tip_radius_mm", rotor.TipRadiusMm);
        RequirePositive(errors, $"{prefix}.disk_thickness_mm", rotor.DiskThicknessMm);
        RequireNonNegative(errors, $"{prefix}.shaft_bore_radius_mm", rotor.ShaftBoreRadiusMm);
        RequirePositive(errors, $"{prefix}.blade.root_chord_mm", rotor.Blade.RootChordMm);
        RequirePositive(errors, $"{prefix}.blade.tip_chord_mm", rotor.Blade.TipChordMm);
        RequirePositive(errors, $"{prefix}.blade.root_thickness_mm", rotor.Blade.RootThicknessMm);
        RequirePositive(errors, $"{prefix}.blade.tip_thickness_mm", rotor.Blade.TipThicknessMm);
        RequireNonNegative(errors, $"{prefix}.blade.root_fillet_mm", rotor.Blade.RootFilletMm);
        RequireNonNegative(errors, $"{prefix}.blade.tip_clearance_mm", rotor.Blade.TipClearanceMm);

        if (rotor.TipRadiusMm <= rotor.HubRadiusMm)
        {
            errors.Add($"{prefix}.tip_radius_mm must be greater than hub_radius_mm.");
        }

        if (rotor.ShaftBoreRadiusMm >= rotor.HubRadiusMm)
        {
            errors.Add($"{prefix}.shaft_bore_radius_mm must be smaller than hub_radius_mm.");
        }
    }

    private static void ValidateStator(StatorParameters stator, List<string> errors, string prefix)
    {
        if (stator.VaneCount < 3)
        {
            errors.Add($"{prefix}.vane_count must be at least 3.");
        }

        RequirePositive(errors, $"{prefix}.hub_radius_mm", stator.HubRadiusMm);
        RequirePositive(errors, $"{prefix}.tip_radius_mm", stator.TipRadiusMm);
        RequirePositive(errors, $"{prefix}.casing_inner_radius_mm", stator.CasingInnerRadiusMm);
        RequirePositive(errors, $"{prefix}.casing_outer_radius_mm", stator.CasingOuterRadiusMm);
        RequirePositive(errors, $"{prefix}.chord_mm", stator.ChordMm);
        RequirePositive(errors, $"{prefix}.thickness_mm", stator.ThicknessMm);
        RequirePositive(errors, $"{prefix}.axial_thickness_mm", stator.AxialThicknessMm);

        if (stator.TipRadiusMm <= stator.HubRadiusMm)
        {
            errors.Add($"{prefix}.tip_radius_mm must be greater than hub_radius_mm.");
        }

        if (stator.CasingInnerRadiusMm < stator.TipRadiusMm)
        {
            errors.Add($"{prefix}.casing_inner_radius_mm must be at least tip_radius_mm.");
        }

        if (stator.CasingOuterRadiusMm <= stator.CasingInnerRadiusMm)
        {
            errors.Add($"{prefix}.casing_outer_radius_mm must be greater than casing_inner_radius_mm.");
        }

        if (Math.Abs(stator.StaggerDeg) > 90)
        {
            errors.Add($"{prefix}.stagger_deg must be between -90 and 90 degrees.");
        }
    }

    private static void ValidatePhysicalAssembly(BuildRequest request, List<string> errors, List<string> warnings)
    {
        var physical = request.PhysicalAssembly;
        if (!physical.Enabled)
        {
            return;
        }

        if (request.CadConstruction.Mode != "compressor_stack_assembly")
        {
            errors.Add("physical_assembly.enabled requires cad_construction.mode compressor_stack_assembly.");
            return;
        }

        var rows = request.StageStack.Rows
            .OrderBy(row => row.StageIndex)
            .ToArray();
        if (rows.Length == 0)
        {
            errors.Add("physical_assembly.enabled requires stage_stack.rows.");
            return;
        }

        var startStage = physical.RepresentativeStartStageIndex;
        var endStage = physical.RepresentativeEndStageIndex;
        if (startStage < 1)
        {
            errors.Add("physical_assembly.representative_start_stage_index must be at least 1.");
        }

        if (endStage < startStage)
        {
            errors.Add("physical_assembly.representative_end_stage_index must be greater than or equal to representative_start_stage_index.");
            return;
        }

        var expectedStageCount = endStage - startStage + 1;
        if (request.StageStack.StageCount != expectedStageCount || rows.Length != expectedStageCount)
        {
            errors.Add($"physical_assembly representative module must contain only stages {startStage:00}-{endStage:00}; stage_stack currently declares {request.StageStack.StageCount} stage(s) and {rows.Length} row(s).");
        }

        for (var stage = startStage; stage <= endStage; stage++)
        {
            if (rows.All(row => row.StageIndex != stage))
            {
                errors.Add($"physical_assembly representative module is missing stage {stage:00}.");
            }
        }

        ValidatePhysicalGapStackup(physical.GapStackup, errors);
        ValidatePhysicalAssemblyGeometry(physical, rows, errors, warnings);
    }

    private static void ValidatePhysicalGapStackup(AxialGapStackupParameters gap, List<string> errors)
    {
        RequirePositive(errors, "physical_assembly.gap_stackup.aero_spacing_mm", gap.AeroSpacingMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.rotor_axial_growth_mm", gap.RotorAxialGrowthMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.stator_casing_growth_delta_mm", gap.StatorCasingGrowthDeltaMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.rotor_axial_float_mm", gap.RotorAxialFloatMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.dynamic_deflection_mm", gap.DynamicDeflectionMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.manufacturing_tolerance_mm", gap.ManufacturingToleranceMm);
        RequireNonNegative(errors, "physical_assembly.gap_stackup.inspection_margin_mm", gap.InspectionMarginMm);
        RequirePositive(errors, "physical_assembly.gap_stackup.provisional_required_cold_gap_mm", gap.ProvisionalRequiredColdGapMm);
    }

    private static void ValidatePhysicalAssemblyGeometry(
        PhysicalAssemblyParameters physical,
        IReadOnlyList<StageRowParameters> rows,
        List<string> errors,
        List<string> warnings)
    {
        var minShaftBoreRadius = rows.Min(row => row.Rotor.ShaftBoreRadiusMm);
        var minRotorHubRadius = rows.Min(row => row.Rotor.HubRadiusMm);
        var minStatorHubRadius = rows.Min(row => row.Stator.HubRadiusMm);
        var maxCasingOuterRadius = rows.Max(row => row.Stator.CasingOuterRadiusMm);
        var centralRadius = physical.TorquePath.CentralDiameterMm / 2.0;

        RequirePositive(errors, "physical_assembly.torque_path.central_diameter_mm", physical.TorquePath.CentralDiameterMm);
        RequirePositive(errors, "physical_assembly.torque_path.module_body_outer_radius_mm", physical.TorquePath.ModuleBodyOuterRadiusMm);
        RequireNonNegative(errors, "physical_assembly.torque_path.module_margin_mm", physical.TorquePath.ModuleMarginMm);
        if (centralRadius > minShaftBoreRadius)
        {
            errors.Add($"physical_assembly.torque_path.central_diameter_mm does not fit through the smallest rotor shaft bore radius ({minShaftBoreRadius:0.###} mm).");
        }

        if (physical.TorquePath.ModuleBodyOuterRadiusMm >= minRotorHubRadius)
        {
            errors.Add("physical_assembly.torque_path.module_body_outer_radius_mm must stay below the smallest rotor hub radius for the representative placeholder module.");
        }

        RequirePositive(errors, "physical_assembly.rotor_module_interface.pilot_outer_radius_mm", physical.RotorModuleInterface.PilotOuterRadiusMm);
        RequirePositive(errors, "physical_assembly.rotor_module_interface.pilot_axial_depth_mm", physical.RotorModuleInterface.PilotAxialDepthMm);
        RequirePositive(errors, "physical_assembly.rotor_module_interface.face_coupling_outer_radius_mm", physical.RotorModuleInterface.FaceCouplingOuterRadiusMm);
        RequirePositive(errors, "physical_assembly.rotor_module_interface.face_coupling_axial_depth_mm", physical.RotorModuleInterface.FaceCouplingAxialDepthMm);
        if (physical.RotorModuleInterface.PilotOuterRadiusMm <= centralRadius)
        {
            errors.Add("physical_assembly.rotor_module_interface.pilot_outer_radius_mm must be outside the central torque-path radius.");
        }

        if (physical.RotorModuleInterface.FaceCouplingOuterRadiusMm <= physical.RotorModuleInterface.PilotOuterRadiusMm)
        {
            errors.Add("physical_assembly.rotor_module_interface.face_coupling_outer_radius_mm must be greater than pilot_outer_radius_mm.");
        }

        if (physical.RotorModuleInterface.FaceCouplingOuterRadiusMm > physical.TorquePath.ModuleBodyOuterRadiusMm)
        {
            errors.Add("physical_assembly.rotor_module_interface.face_coupling_outer_radius_mm must fit inside module_body_outer_radius_mm.");
        }

        if (!physical.StatorCarrier.Enabled)
        {
            errors.Add("physical_assembly.stator_carrier.enabled must be true for the representative physical module.");
        }
        RequireNonNegative(errors, "physical_assembly.stator_carrier.carrier_extra_radial_mm", physical.StatorCarrier.CarrierExtraRadialMm);
        if (physical.StatorCarrier.AntiRotationPlaceholderCount < 1)
        {
            errors.Add("physical_assembly.stator_carrier.anti_rotation_placeholder_count must be at least 1.");
        }

        if (!physical.InnerShroud.Enabled)
        {
            errors.Add("physical_assembly.inner_shroud.enabled must be true to block hub-side stator bypass.");
        }
        RequirePositive(errors, "physical_assembly.inner_shroud.inner_radius_mm", physical.InnerShroud.InnerRadiusMm);
        RequirePositive(errors, "physical_assembly.inner_shroud.axial_depth_mm", physical.InnerShroud.AxialDepthMm);
        RequireNonNegative(errors, "physical_assembly.inner_shroud.outer_clearance_to_stator_hub_mm", physical.InnerShroud.OuterClearanceToStatorHubMm);
        var shroudOuterRadius = minStatorHubRadius - physical.InnerShroud.OuterClearanceToStatorHubMm;
        if (physical.InnerShroud.InnerRadiusMm <= centralRadius)
        {
            errors.Add("physical_assembly.inner_shroud.inner_radius_mm must be outside the central torque-path radius.");
        }

        if (shroudOuterRadius <= physical.InnerShroud.InnerRadiusMm)
        {
            errors.Add("physical_assembly.inner_shroud outer radius derived from stator hub clearance must be greater than inner_radius_mm.");
        }

        if (!physical.InterstageSeal.Enabled)
        {
            errors.Add("physical_assembly.interstage_seal.enabled must be true for leakage-control placeholder CAD.");
        }
        RequirePositive(errors, "physical_assembly.interstage_seal.seal_land_outer_radius_mm", physical.InterstageSeal.SealLandOuterRadiusMm);
        RequirePositive(errors, "physical_assembly.interstage_seal.seal_land_axial_depth_mm", physical.InterstageSeal.SealLandAxialDepthMm);
        RequirePositive(errors, "physical_assembly.interstage_seal.stationary_seal_outer_radius_mm", physical.InterstageSeal.StationarySealOuterRadiusMm);
        RequirePositive(errors, "physical_assembly.interstage_seal.stationary_seal_axial_depth_mm", physical.InterstageSeal.StationarySealAxialDepthMm);
        if (physical.InterstageSeal.SealLandOuterRadiusMm <= physical.InnerShroud.InnerRadiusMm)
        {
            errors.Add("physical_assembly.interstage_seal.seal_land_outer_radius_mm must be outside the inner shroud inner radius.");
        }

        if (physical.InterstageSeal.StationarySealOuterRadiusMm <= physical.InterstageSeal.SealLandOuterRadiusMm)
        {
            errors.Add("physical_assembly.interstage_seal.stationary_seal_outer_radius_mm must be greater than seal_land_outer_radius_mm.");
        }

        if (physical.InterstageSeal.StationarySealOuterRadiusMm >= shroudOuterRadius)
        {
            errors.Add("physical_assembly.interstage_seal.stationary_seal_outer_radius_mm must fit inside the derived stator inner shroud outer radius.");
        }

        if (!physical.CasingPlaceholder.Enabled)
        {
            errors.Add("physical_assembly.casing_placeholder.enabled must be true for split-casing/service placeholder CAD.");
        }
        RequirePositive(errors, "physical_assembly.casing_placeholder.service_access_marker_radius_mm", physical.CasingPlaceholder.ServiceAccessMarkerRadiusMm);
        if (physical.CasingPlaceholder.SplitLineMarkerCount < 1)
        {
            errors.Add("physical_assembly.casing_placeholder.split_line_marker_count must be at least 1.");
        }

        if (physical.CasingPlaceholder.ServiceAccessMarkerRadiusMm <= maxCasingOuterRadius)
        {
            errors.Add("physical_assembly.casing_placeholder.service_access_marker_radius_mm must be outside the representative casing outer radius.");
        }

        ValidatePhysicalAxialGaps(physical.GapStackup, rows, errors, warnings);
        warnings.Add($"Physical assembly representative module validation enabled for stages {physical.RepresentativeStartStageIndex:00}-{physical.RepresentativeEndStageIndex:00}; full 32-stage physical rollout remains blocked until this module is reviewed.");
    }

    private static void ValidatePhysicalAxialGaps(
        AxialGapStackupParameters gap,
        IReadOnlyList<StageRowParameters> rows,
        List<string> errors,
        List<string> warnings)
    {
        var requiredGap = Math.Max(gap.ProvisionalRequiredColdGapMm, gap.CalculatedRequiredColdGapMm);
        for (var index = 0; index < rows.Count; index++)
        {
            var row = rows[index];
            var rotorToStatorGap = row.StatorAxialStationMm
                - row.RotorAxialStationMm
                - row.Rotor.DiskThicknessMm / 2.0
                - row.Stator.AxialThicknessMm / 2.0;
            if (rotorToStatorGap + 1e-6 < requiredGap)
            {
                errors.Add($"Stage {row.StageIndex:00} rotor-to-stator axial gap is {rotorToStatorGap:0.###} mm, below required {requiredGap:0.###} mm.");
            }

            if (index + 1 < rows.Count)
            {
                var next = rows[index + 1];
                var statorToNextRotorGap = next.RotorAxialStationMm
                    - row.StatorAxialStationMm
                    - row.Stator.AxialThicknessMm / 2.0
                    - next.Rotor.DiskThicknessMm / 2.0;
                if (statorToNextRotorGap + 1e-6 < requiredGap)
                {
                    errors.Add($"Stage {row.StageIndex:00} stator-to-stage-{next.StageIndex:00}-rotor axial gap is {statorToNextRotorGap:0.###} mm, below required {requiredGap:0.###} mm.");
                }
            }

            warnings.Add($"Stage {row.StageIndex:00} physical axial gap check: rotor-to-stator={rotorToStatorGap:0.###} mm, required={requiredGap:0.###} mm.");
        }
    }
}
