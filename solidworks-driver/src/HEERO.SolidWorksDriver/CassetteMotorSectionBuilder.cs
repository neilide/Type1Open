using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class CassetteMotorSectionBuilder
{
    private readonly SolidWorksConnector _connector;
    private readonly ParasolidExporter _exporter;

    public CassetteMotorSectionBuilder(SolidWorksConnector connector, ParasolidExporter exporter)
    {
        _connector = connector;
        _exporter = exporter;
    }

    public CassetteMotorSectionBuildOutputs Build(
        BuildRequest request,
        CadOutputPaths outputPaths,
        List<string> warnings)
    {
        var section = request.MotorSection;
        Directory.CreateDirectory(outputPaths.OutputDirectory);

        TryCloseAllDocuments(warnings, "before cassette motor section generation");

        if (section.BuildScope == "stator_unit_cell")
        {
            var geometry = StatorMotorGeometry.FromMotorSection(section, warnings);
            var unitCellPaths = new StatorUnitCellOutputPaths(
                outputPaths.OutputDirectory,
                outputPaths.BladePart!,
                outputPaths.RotorPart,
                outputPaths.Assembly!,
                outputPaths.Parasolid,
                outputPaths.Stl,
                request.SolidWorks.ExportParasolid);

            var coilBuilder = new StatorCoilAndLaminationBuilder(_connector, _exporter);
            var unitCellOutputs = coilBuilder.Build(geometry, section, unitCellPaths, warnings);

            return new CassetteMotorSectionBuildOutputs(
                unitCellOutputs.AssemblyPath,
                unitCellOutputs.SlotCoilPartPath,
                unitCellOutputs.LaminationSheetPartPath,
                unitCellOutputs.ParasolidPath,
                unitCellOutputs.StlPath);
        }

        if (section.BuildScope == "stator_lamination_sheet")
        {
            var ringGeometry = StatorFullRingGeometry.FromMotorSection(section, warnings);
            var ringPaths = new StatorFullRingLaminationOutputPaths(
                outputPaths.OutputDirectory,
                outputPaths.BladePart!,
                outputPaths.Parasolid,
                outputPaths.Stl,
                request.SolidWorks.ExportParasolid);

            var ringBuilder = new StatorFullRingLaminationBuilder(_connector, _exporter);
            var ringOutputs = ringBuilder.Build(ringGeometry, section, ringPaths, warnings);

            return new CassetteMotorSectionBuildOutputs(
                ringOutputs.LaminationSheetPartPath,
                null,
                ringOutputs.LaminationSheetPartPath,
                ringOutputs.ParasolidPath,
                ringOutputs.StlPath);
        }

        var statorPart = _connector.CreatePart();
        BuildStatorPart(statorPart, section, warnings);
        _exporter.SaveModel(statorPart, outputPaths.BladePart!, warnings, "cassette motor stationary stator section");
        TryCloseAllDocuments(warnings, "after cassette motor stator save");

        var rotorPart = _connector.CreatePart();
        BuildRotorPart(rotorPart, section, warnings);
        _exporter.SaveModel(rotorPart, outputPaths.RotorPart, warnings, "cassette motor rotating induction rotor section");
        TryCloseAllDocuments(warnings, "after cassette motor rotor save");

        var assembly = _connector.CreateAssembly();
        var stageId = section.StageIndex.ToString("00");
        AddComponent(assembly, outputPaths.BladePart!, $"COMP_STAGE_{stageId}_MOTOR_STATOR_SECTION", warnings);
        AddComponent(assembly, outputPaths.RotorPart, $"COMP_STAGE_{stageId}_INDUCTION_ROTOR_SECTION", warnings);
        TryRebuild(assembly);
        _exporter.SaveModel(assembly, outputPaths.Assembly!, warnings, "cassette motor rotor/stator section assembly");

        string? parasolidPath = null;
        if (request.SolidWorks.ExportParasolid)
        {
            _exporter.ExportParasolidModel(assembly, outputPaths.Parasolid, warnings);
            parasolidPath = outputPaths.Parasolid;
        }

        var stlPath = _exporter.TryExportStlModel(assembly, outputPaths.Stl, warnings);
        warnings.Add("Cassette motor section CAD generated simplified topology solids: stator yoke, teeth, solid winding packs, rotor bars, end rings, back iron, and retaining sleeve. No individual wire turns or lamination sheets were modeled.");
        warnings.Add($"Cassette motor section radial air gap is {section.RotorInnerRadiusMm - section.StatorOuterRadiusMm:0.###} mm.");
        return new CassetteMotorSectionBuildOutputs(
            outputPaths.Assembly!,
            outputPaths.RotorPart,
            outputPaths.BladePart!,
            parasolidPath,
            stlPath);
    }

    private static void BuildStatorPart(ComObject part, MotorSectionParameters section, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateCenteredAnnularExtrusion(
            part,
            section.StatorInnerRadiusMm,
            section.StatorYokeOuterRadiusMm,
            section.ActiveStackLengthMm,
            "MOTOR_STATOR_BACK_YOKE_SOLID_LAMINATIONS");

        var toothAngleRad = section.StatorToothTipWidthMm / section.StatorOuterRadiusMm;
        CreatePatternedSectorExtrusions(
            part,
            section.StatorSlotCount,
            section.StatorYokeOuterRadiusMm,
            section.StatorOuterRadiusMm,
            toothAngleRad,
            section.ActiveStackLengthMm,
            "MOTOR_STATOR_TOOTH",
            warnings);

        if (section.IncludeWindingPackSolids)
        {
            var slotPitchRad = 2.0 * Math.PI / section.StatorSlotCount;
            var windingAngleRad = Math.Max(slotPitchRad * 0.18, (slotPitchRad - toothAngleRad) * 0.72);
            CreatePatternedSectorExtrusions(
                part,
                section.StatorSlotCount,
                section.WindingInnerRadiusMm,
                section.WindingOuterRadiusMm,
                windingAngleRad,
                section.ActiveStackLengthMm * 0.92,
                "MOTOR_STATOR_SLOT_WINDING_PACK_SOLID",
                warnings,
                slotPitchRad / 2.0);
        }

        TryRebuild(part);
        warnings.Add($"Motor stator modeled as yoke plus {section.StatorSlotCount} simplified teeth and {section.StatorSlotCount} solid slot-fill winding packs; no individual wires or laminations.");
    }

    private static void BuildRotorPart(ComObject part, MotorSectionParameters section, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateCenteredAnnularExtrusion(
            part,
            section.RotorBarOuterRadiusMm,
            section.RotorBackironOuterRadiusMm,
            section.ActiveStackLengthMm,
            "INDUCTION_ROTOR_BACKIRON_SOLID");

        if (section.IncludeRotorBarSolids)
        {
            var barMeanRadiusMm = (section.RotorInnerRadiusMm + section.RotorBarOuterRadiusMm) / 2.0;
            var barAngleRad = section.RotorBarWidthMm / barMeanRadiusMm;
            CreatePatternedSectorExtrusions(
                part,
                section.RotorBarCount,
                section.RotorInnerRadiusMm,
                section.RotorBarOuterRadiusMm,
                barAngleRad,
                section.ActiveStackLengthMm,
                "INDUCTION_ROTOR_SQUIRREL_CAGE_BAR",
                warnings);
        }

        if (section.EndRingAxialEachMm > 0.0)
        {
            try
            {
                CreateOffsetAnnularExtrusion(
                    part,
                    section.EndRingInnerRadiusMm,
                    section.EndRingOuterRadiusMm,
                    section.EndRingAxialEachMm,
                    section.ActiveStackLengthMm / 2.0 + section.EndRingAxialEachMm / 2.0,
                    "INDUCTION_ROTOR_FRONT_END_RING");
                CreateOffsetAnnularExtrusion(
                    part,
                    section.EndRingInnerRadiusMm,
                    section.EndRingOuterRadiusMm,
                    section.EndRingAxialEachMm,
                    -section.ActiveStackLengthMm / 2.0 - section.EndRingAxialEachMm / 2.0,
                    "INDUCTION_ROTOR_REAR_END_RING");
            }
            catch (Exception ex)
            {
                warnings.Add($"Could not place separate end rings on offset planes; falling back to centered end-ring envelope: {ex.Message}");
                CreateCenteredAnnularExtrusion(
                    part,
                    section.EndRingInnerRadiusMm,
                    section.EndRingOuterRadiusMm,
                    section.ActiveStackLengthMm + 2.0 * section.EndRingAxialEachMm,
                    "INDUCTION_ROTOR_END_RING_COMBINED_ENVELOPE");
            }
        }

        CreateCenteredAnnularExtrusion(
            part,
            section.RotorBackironOuterRadiusMm,
            section.RetainingSleeveOuterRadiusMm,
            section.ActiveStackLengthMm,
            "INDUCTION_ROTOR_RETAINING_SLEEVE_SOLID");
        TryRebuild(part);
        warnings.Add($"Induction rotor modeled as {section.RotorBarCount} simplified squirrel-cage bars, end rings, rotor back iron, and retaining sleeve.");
    }

    private static void BuildStatorUnitCellPart(ComObject part, MotorSectionParameters section, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        // Coupon axes:
        // X = tangential (circumference)
        // Y = axial (lamination stack / active length)
        // Z = radial (bore at 0, air-gap face at yokeDepth + slotDepth)
        var slotPitchMm = 2.0 * Math.PI * section.StatorOuterRadiusMm / section.StatorSlotCount;
        var yokeDepthMm = section.StatorYokeOuterRadiusMm - section.StatorInnerRadiusMm;
        var slotDepthMm = section.StatorOuterRadiusMm - section.StatorYokeOuterRadiusMm;
        var radialOuterMm = yokeDepthMm + slotDepthMm;
        var slotBodyWidthMm = slotPitchMm - section.StatorToothStemWidthMm;
        var couponWidthMm = 3.0 * section.StatorToothStemWidthMm + 2.0 * slotBodyWidthMm;
        var stackLengthMm = section.ActiveStackLengthMm;
        var leftEdgeX = -couponWidthMm / 2.0;
        var toothCenters = new[]
        {
            leftEdgeX + section.StatorToothStemWidthMm / 2.0,
            leftEdgeX + section.StatorToothStemWidthMm + slotBodyWidthMm + section.StatorToothStemWidthMm / 2.0,
            leftEdgeX + 2.0 * section.StatorToothStemWidthMm + 2.0 * slotBodyWidthMm + section.StatorToothStemWidthMm / 2.0
        };
        var slotCenters = new[]
        {
            leftEdgeX + section.StatorToothStemWidthMm + slotBodyWidthMm / 2.0,
            leftEdgeX + 2.0 * section.StatorToothStemWidthMm + slotBodyWidthMm + slotBodyWidthMm / 2.0
        };

        TryCreateLaminationSheetIronExtrusion(
            part,
            section,
            couponWidthMm,
            stackLengthMm,
            yokeDepthMm,
            radialOuterMm,
            toothCenters,
            warnings);

        var slotLinerRadialTopMm = radialOuterMm - section.StatorToothShoeDepthMm;
        var windingRadialDepthMm = slotLinerRadialTopMm
            - yokeDepthMm
            - section.SlotWedgeDepthMm
            - section.WindingPackClearanceMm;
        var windingRadialCenterMm = yokeDepthMm + section.WindingPackClearanceMm + windingRadialDepthMm / 2.0;

        foreach (var slotCenter in slotCenters)
        {
            var leftLinerX = slotCenter - slotBodyWidthMm / 2.0 + section.SlotLinerThicknessMm / 2.0;
            var rightLinerX = slotCenter + slotBodyWidthMm / 2.0 - section.SlotLinerThicknessMm / 2.0;
            TryCreateTangentialAxialRadialPrism(
                part,
                leftLinerX,
                0.0,
                section.SlotLinerThicknessMm,
                stackLengthMm * 0.98,
                yokeDepthMm,
                slotLinerRadialTopMm,
                "STATOR_UNIT_CELL_SLOT_LINER_LEFT_SOLID",
                warnings);
            TryCreateTangentialAxialRadialPrism(
                part,
                rightLinerX,
                0.0,
                section.SlotLinerThicknessMm,
                stackLengthMm * 0.98,
                yokeDepthMm,
                slotLinerRadialTopMm,
                "STATOR_UNIT_CELL_SLOT_LINER_RIGHT_SOLID",
                warnings);

            var windingWidthMm = slotBodyWidthMm
                - 2.0 * section.SlotLinerThicknessMm
                - 2.0 * section.WindingPackClearanceMm;
            TryCreateTangentialAxialRadialPrism(
                part,
                slotCenter,
                0.0,
                windingWidthMm,
                stackLengthMm * 0.92,
                windingRadialCenterMm - windingRadialDepthMm / 2.0,
                windingRadialCenterMm + windingRadialDepthMm / 2.0,
                "STATOR_UNIT_CELL_SOLID_COPPER_WINDING_PACK_PLACEHOLDER",
                warnings);

            TryCreateTangentialAxialRadialPrism(
                part,
                slotCenter,
                0.0,
                section.SlotWedgeWidthMm,
                stackLengthMm * 0.96,
                slotLinerRadialTopMm - section.SlotWedgeDepthMm,
                slotLinerRadialTopMm,
                "STATOR_UNIT_CELL_SLOT_WEDGE_SOLID",
                warnings);
        }

        if (section.LaminationWitnessGrooveCount > 0)
        {
            var spacingMm = stackLengthMm / (section.LaminationWitnessGrooveCount + 1.0);
            for (var index = 1; index <= section.LaminationWitnessGrooveCount; index++)
            {
                var axialCenterMm = -stackLengthMm / 2.0 + spacingMm * index;
                TryCreateTangentialAxialRadialPrism(
                    part,
                    0.0,
                    axialCenterMm,
                    couponWidthMm,
                    section.LaminationWitnessGrooveDepthMm,
                    0.0,
                    radialOuterMm,
                    $"STATOR_UNIT_CELL_LAMINATION_WITNESS_LINE_{index:00}",
                    warnings);
            }
        }

        TryRebuild(part);
        warnings.Add("Stator unit-cell iron is one connected lamination-sheet profile (yoke, tooth stems, and tooth shoes) extruded along the axial stack; slot inserts remain separate.");
    }

    private static void TryCreateLaminationSheetIronExtrusion(
        ComObject part,
        MotorSectionParameters section,
        double couponWidthMm,
        double stackLengthMm,
        double yokeDepthMm,
        double radialOuterMm,
        double[] toothCenters,
        List<string> warnings)
    {
        try
        {
            var outline = BuildLaminationSheetOutlinePoints(
                section,
                couponWidthMm,
                yokeDepthMm,
                radialOuterMm,
                toothCenters);
            CreateLaminationSheetExtrusion(part, outline, stackLengthMm, "STATOR_UNIT_CELL_LAMINATION_SHEET_IRON_PROFILE");
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped unified lamination-sheet iron profile: {ex.Message}");
        }
    }

    private static List<(double X, double Z)> BuildLaminationSheetOutlinePoints(
        MotorSectionParameters section,
        double couponWidthMm,
        double yokeDepthMm,
        double radialOuterMm,
        double[] toothCenters)
    {
        var halfWidth = couponWidthMm / 2.0;
        var shoeTopMm = radialOuterMm;
        var shoeBottomMm = radialOuterMm - section.StatorToothShoeDepthMm;
        var points = new List<(double X, double Z)>
        {
            (-halfWidth, 0.0),
            (halfWidth, 0.0),
            (halfWidth, yokeDepthMm),
        };

        var rightMarginStem = toothCenters[^1] + section.StatorToothStemWidthMm / 2.0;
        if (rightMarginStem < halfWidth)
        {
            points.Add((rightMarginStem, yokeDepthMm));
        }

        for (var index = toothCenters.Length - 1; index >= 0; index--)
        {
            AppendToothProfilePoints(
                points,
                toothCenters[index],
                section.StatorToothStemWidthMm,
                section.StatorToothShoeWidthMm,
                yokeDepthMm,
                shoeBottomMm,
                shoeTopMm);

            if (index > 0)
            {
                var nextStemRight = toothCenters[index - 1] + section.StatorToothStemWidthMm / 2.0;
                points.Add((nextStemRight, yokeDepthMm));
            }
        }

        var leftMarginStem = toothCenters[0] - section.StatorToothStemWidthMm / 2.0;
        if (leftMarginStem > -halfWidth)
        {
            points.Add((leftMarginStem, yokeDepthMm));
        }

        points.Add((-halfWidth, yokeDepthMm));
        return points;
    }

    private static void AppendToothProfilePoints(
        List<(double X, double Z)> points,
        double toothCenter,
        double stemWidthMm,
        double shoeWidthMm,
        double yokeDepthMm,
        double shoeBottomMm,
        double shoeTopMm)
    {
        var stemRight = toothCenter + stemWidthMm / 2.0;
        var stemLeft = toothCenter - stemWidthMm / 2.0;
        var shoeRight = toothCenter + shoeWidthMm / 2.0;
        var shoeLeft = toothCenter - shoeWidthMm / 2.0;

        points.Add((stemRight, yokeDepthMm));
        points.Add((stemRight, shoeBottomMm));
        points.Add((shoeRight, shoeBottomMm));
        points.Add((shoeRight, shoeTopMm));
        points.Add((shoeLeft, shoeTopMm));
        points.Add((shoeLeft, shoeBottomMm));
        points.Add((stemLeft, shoeBottomMm));
        points.Add((stemLeft, yokeDepthMm));
    }

    private static void CreateLaminationSheetExtrusion(
        ComObject part,
        List<(double X, double Z)> outlinePoints,
        double stackLengthMm,
        string featureName)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var halfLength = CadMath.MmToMeters(stackLengthMm / 2.0);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Top Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);

        for (var index = 0; index < outlinePoints.Count; index++)
        {
            var start = outlinePoints[index];
            var end = outlinePoints[(index + 1) % outlinePoints.Count];
            sketchManager.CallRaw(
                "CreateLine",
                CadMath.MmToMeters(start.X),
                CadMath.MmToMeters(start.Z),
                0.0,
                CadMath.MmToMeters(end.X),
                CadMath.MmToMeters(end.Z),
                0.0);
        }

        sketchManager.CallRaw("InsertSketch", true);

        object? featureResult;
        try
        {
            featureResult = featureManager.CallRaw(
                "FeatureExtrusion2",
                true,
                false,
                false,
                6,
                6,
                halfLength,
                halfLength,
                false,
                false,
                false,
                false,
                0.0,
                0.0,
                false,
                false,
                false,
                false,
                false,
                true,
                false,
                0,
                0.0,
                false);
        }
        catch
        {
            featureResult = null;
        }

        if (featureResult is null)
        {
            throw new InvalidOperationException("SolidWorks could not extrude the unified lamination-sheet iron profile.");
        }

        ComObject.Wrap(featureResult, "FeatureExtrusion2").Set("Name", featureName);
    }

    private static void CreateCenteredAnnularExtrusion(
        ComObject part,
        double innerRadiusMm,
        double outerRadiusMm,
        double axialLengthMm,
        string featureName)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var innerRadius = CadMath.MmToMeters(innerRadiusMm);
        var outerRadius = CadMath.MmToMeters(outerRadiusMm);
        var halfLength = CadMath.MmToMeters(axialLengthMm / 2.0);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadius);
        sketchManager.CallRaw("InsertSketch", true);

        var feature = featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
            6,
            halfLength,
            halfLength,
            false,
            false,
            false,
            false,
            0.0,
            0.0,
            false,
            false,
            false,
            false,
            false,
            true,
            false,
            0,
            0.0,
            false);
        feature.Set("Name", featureName);
    }

    private static void CreatePatternedSectorExtrusions(
        ComObject part,
        int count,
        double innerRadiusMm,
        double outerRadiusMm,
        double angularWidthRad,
        double axialLengthMm,
        string featureNamePrefix,
        List<string> warnings,
        double phaseOffsetRad = 0.0)
    {
        for (var index = 0; index < count; index++)
        {
            var centerAngleRad = phaseOffsetRad + index * 2.0 * Math.PI / count;
            var featureName = $"{featureNamePrefix}_{index + 1:00}";
            try
            {
                CreateCenteredSectorExtrusion(
                    part,
                    innerRadiusMm,
                    outerRadiusMm,
                    centerAngleRad - angularWidthRad / 2.0,
                    centerAngleRad + angularWidthRad / 2.0,
                    axialLengthMm,
                    featureName);
            }
            catch (Exception ex)
            {
                try
                {
                    CreateCenteredSectorExtrusion(
                        part,
                        innerRadiusMm,
                        outerRadiusMm,
                        centerAngleRad - angularWidthRad * 0.35,
                        centerAngleRad + angularWidthRad * 0.35,
                        axialLengthMm,
                        $"{featureName}_RETRY_NARROW");
                    warnings.Add($"SolidWorks accepted narrowed retry for simplified motor sector '{featureName}' after the first profile failed: {ex.Message}");
                }
                catch (Exception retryEx)
                {
                    warnings.Add($"SolidWorks skipped simplified motor sector '{featureName}': {retryEx.Message}");
                }
            }
        }
    }

    private static void CreateCenteredSectorExtrusion(
        ComObject part,
        double innerRadiusMm,
        double outerRadiusMm,
        double startAngleRad,
        double endAngleRad,
        double axialLengthMm,
        string featureName)
    {
        var extension = part.GetObject("Extension");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        DrawSectorSketchAndExtrude(part, innerRadiusMm, outerRadiusMm, startAngleRad, endAngleRad, axialLengthMm, featureName);
    }

    private static void TryCreateCenteredRectangleExtrusion(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double widthMm,
        double heightMm,
        double axialLengthMm,
        string featureName,
        List<string> warnings)
    {
        if (widthMm <= 0.0 || heightMm <= 0.0 || axialLengthMm <= 0.0)
        {
            warnings.Add($"Skipped invalid rectangle feature '{featureName}' with width={widthMm:0.###} mm, height={heightMm:0.###} mm, length={axialLengthMm:0.###} mm.");
            return;
        }

        try
        {
            CreateCenteredRectangleExtrusion(part, centerXMm, centerYMm, widthMm, heightMm, axialLengthMm, featureName);
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped rectangle feature '{featureName}': {ex.Message}");
        }
    }

    private static void TryCreateTangentialAxialRadialPrism(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double tangentialWidthMm,
        double axialHeightMm,
        double radialStartMm,
        double radialEndMm,
        string featureName,
        List<string> warnings)
    {
        var radialDepthMm = radialEndMm - radialStartMm;
        if (tangentialWidthMm <= 0.0 || axialHeightMm <= 0.0 || radialDepthMm <= 0.0)
        {
            warnings.Add($"Skipped invalid tangential-axial-radial prism '{featureName}' with width={tangentialWidthMm:0.###} mm, axial={axialHeightMm:0.###} mm, radial depth={radialDepthMm:0.###} mm.");
            return;
        }

        try
        {
            CreateTangentialAxialRadialPrism(
                part,
                centerXMm,
                centerYMm,
                tangentialWidthMm,
                axialHeightMm,
                radialStartMm,
                radialEndMm,
                featureName);
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped tangential-axial-radial prism '{featureName}': {ex.Message}");
        }
    }

    private static void CreateTangentialAxialRadialPrism(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double tangentialWidthMm,
        double axialHeightMm,
        double radialStartMm,
        double radialEndMm,
        string featureName)
    {
        part.CallRaw("ClearSelection2", true);
        var plane = CreateOffsetReferencePlane(part, radialStartMm, $"{featureName}_RADIAL_START");
        plane.CallRaw("Select2", false, 0);
        DrawRectangleSketchAndExtrudeOneSided(
            part,
            centerXMm,
            centerYMm,
            tangentialWidthMm,
            axialHeightMm,
            radialEndMm - radialStartMm,
            featureName);
    }

    private static void CreateCenteredRectangleExtrusion(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double widthMm,
        double heightMm,
        double axialLengthMm,
        string featureName)
    {
        var extension = part.GetObject("Extension");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        DrawRectangleSketchAndExtrude(part, centerXMm, centerYMm, widthMm, heightMm, axialLengthMm, featureName);
    }

    private static void CreateOffsetAnnularExtrusion(
        ComObject part,
        double innerRadiusMm,
        double outerRadiusMm,
        double axialLengthMm,
        double planeOffsetMm,
        string featureName)
    {
        var plane = CreateOffsetReferencePlane(part, planeOffsetMm, $"{featureName}_MIDPLANE");
        part.CallRaw("ClearSelection2", true);
        plane.CallRaw("Select2", false, 0);
        DrawAnnulusSketchAndExtrude(part, innerRadiusMm, outerRadiusMm, axialLengthMm, featureName);
    }

    private static ComObject CreateOffsetReferencePlane(ComObject part, double planeOffsetMm, string planeName)
    {
        var extension = part.GetObject("Extension");
        var featureManager = part.GetObject("FeatureManager");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        var plane = featureManager.CallObject("InsertRefPlane", 8, CadMath.MmToMeters(planeOffsetMm), 0, 0, 0, 0);
        plane.Set("Name", planeName);
        return plane;
    }

    private static void DrawAnnulusSketchAndExtrude(
        ComObject part,
        double innerRadiusMm,
        double outerRadiusMm,
        double axialLengthMm,
        string featureName)
    {
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var innerRadius = CadMath.MmToMeters(innerRadiusMm);
        var outerRadius = CadMath.MmToMeters(outerRadiusMm);
        var halfLength = CadMath.MmToMeters(axialLengthMm / 2.0);

        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadius);
        sketchManager.CallRaw("InsertSketch", true);

        var feature = featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
            6,
            halfLength,
            halfLength,
            false,
            false,
            false,
            false,
            0.0,
            0.0,
            false,
            false,
            false,
            false,
            false,
            true,
            false,
            0,
            0.0,
            false);
        feature.Set("Name", featureName);
    }

    private static void DrawRectangleSketchAndExtrude(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double widthMm,
        double heightMm,
        double axialLengthMm,
        string featureName)
    {
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var centerX = CadMath.MmToMeters(centerXMm);
        var centerY = CadMath.MmToMeters(centerYMm);
        var halfWidth = CadMath.MmToMeters(widthMm / 2.0);
        var halfHeight = CadMath.MmToMeters(heightMm / 2.0);
        var halfLength = CadMath.MmToMeters(axialLengthMm / 2.0);
        var left = centerX - halfWidth;
        var right = centerX + halfWidth;
        var bottom = centerY - halfHeight;
        var top = centerY + halfHeight;

        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateLine", left, bottom, 0.0, right, bottom, 0.0);
        sketchManager.CallRaw("CreateLine", right, bottom, 0.0, right, top, 0.0);
        sketchManager.CallRaw("CreateLine", right, top, 0.0, left, top, 0.0);
        sketchManager.CallRaw("CreateLine", left, top, 0.0, left, bottom, 0.0);
        sketchManager.CallRaw("InsertSketch", true);

        var feature = featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
            6,
            halfLength,
            halfLength,
            false,
            false,
            false,
            false,
            0.0,
            0.0,
            false,
            false,
            false,
            false,
            false,
            true,
            false,
            0,
            0.0,
            false);
        feature.Set("Name", featureName);
    }

    private static void DrawRectangleSketchAndExtrudeOneSided(
        ComObject part,
        double centerXMm,
        double centerYMm,
        double widthMm,
        double heightMm,
        double depthMm,
        string featureName)
    {
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var centerX = CadMath.MmToMeters(centerXMm);
        var centerY = CadMath.MmToMeters(centerYMm);
        var halfWidth = CadMath.MmToMeters(widthMm / 2.0);
        var halfHeight = CadMath.MmToMeters(heightMm / 2.0);
        var depth = CadMath.MmToMeters(depthMm);
        var left = centerX - halfWidth;
        var right = centerX + halfWidth;
        var bottom = centerY - halfHeight;
        var top = centerY + halfHeight;

        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateLine", left, bottom, 0.0, right, bottom, 0.0);
        sketchManager.CallRaw("CreateLine", right, bottom, 0.0, right, top, 0.0);
        sketchManager.CallRaw("CreateLine", right, top, 0.0, left, top, 0.0);
        sketchManager.CallRaw("CreateLine", left, top, 0.0, left, bottom, 0.0);
        sketchManager.CallRaw("InsertSketch", true);

        var feature = featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            0,
            0,
            depth,
            0.0,
            false,
            false,
            false,
            false,
            0.0,
            0.0,
            false,
            false,
            false,
            false,
            false,
            true,
            false,
            0,
            0.0,
            false);
        feature.Set("Name", featureName);
    }

    private static void DrawSectorSketchAndExtrude(
        ComObject part,
        double innerRadiusMm,
        double outerRadiusMm,
        double startAngleRad,
        double endAngleRad,
        double axialLengthMm,
        string featureName)
    {
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var innerRadius = CadMath.MmToMeters(innerRadiusMm);
        var outerRadius = CadMath.MmToMeters(outerRadiusMm);
        var halfLength = CadMath.MmToMeters(axialLengthMm / 2.0);
        var points = SectorPoints(innerRadius, outerRadius, startAngleRad, endAngleRad);

        sketchManager.CallRaw("InsertSketch", true);
        for (var index = 0; index < points.Count; index++)
        {
            var start = points[index];
            var end = points[(index + 1) % points.Count];
            sketchManager.CallRaw("CreateLine", start.X, start.Y, 0.0, end.X, end.Y, 0.0);
        }
        sketchManager.CallRaw("InsertSketch", true);

        var feature = featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
            6,
            halfLength,
            halfLength,
            false,
            false,
            false,
            false,
            0.0,
            0.0,
            false,
            false,
            false,
            false,
            false,
            true,
            false,
            0,
            0.0,
            false);
        feature.Set("Name", featureName);
    }

    private static List<(double X, double Y)> SectorPoints(
        double innerRadius,
        double outerRadius,
        double startAngleRad,
        double endAngleRad)
    {
        return new List<(double X, double Y)>
        {
            (outerRadius * Math.Cos(startAngleRad), outerRadius * Math.Sin(startAngleRad)),
            (outerRadius * Math.Cos(endAngleRad), outerRadius * Math.Sin(endAngleRad)),
            (innerRadius * Math.Cos(endAngleRad), innerRadius * Math.Sin(endAngleRad)),
            (innerRadius * Math.Cos(startAngleRad), innerRadius * Math.Sin(startAngleRad))
        };
    }

    private void AddComponent(ComObject assembly, string partPath, string label, List<string> warnings)
    {
        TryEnsurePartLoaded(partPath, warnings, label);
        var component = InsertComponent(assembly, partPath, label);
        TryNameComponent(component, label, warnings);
    }

    private void TryEnsurePartLoaded(string path, List<string> warnings, string label)
    {
        try
        {
            _connector.OpenPart(path);
        }
        catch (Exception ex)
        {
            warnings.Add($"Cassette motor section assembly could not silently reopen {label}; using SolidWorks insertion by path: {ex.Message}");
        }
    }

    private static ComObject InsertComponent(ComObject assembly, string partPath, string label)
    {
        var attempts = new (string MethodName, object?[] Args)[]
        {
            ("AddComponent5", new object?[] { partPath, 2, "", false, "", 0.0, 0.0, 0.0 }),
            ("AddComponent4", new object?[] { partPath, "", 0.0, 0.0, 0.0 }),
            ("AddComponent3", new object?[] { partPath, 0.0, 0.0, 0.0 }),
            ("AddComponent", new object?[] { partPath, 0.0, 0.0, 0.0 })
        };
        var failures = new List<string>();
        foreach (var attempt in attempts)
        {
            try
            {
                var result = assembly.CallRaw(attempt.MethodName, attempt.Args);
                if (result is bool boolResult)
                {
                    if (!boolResult)
                    {
                        failures.Add($"{attempt.MethodName}: SolidWorks returned false.");
                        continue;
                    }

                    try
                    {
                        return assembly.GetObject("SelectionManager").CallObject("GetSelectedObject6", 1, -1);
                    }
                    catch (Exception ex)
                    {
                        failures.Add($"{attempt.MethodName}: inserted component but selection lookup failed: {ex.Message}");
                        continue;
                    }
                }

                if (result is not null)
                {
                    return ComObject.Wrap(result, attempt.MethodName);
                }

                failures.Add($"{attempt.MethodName}: SolidWorks returned null.");
            }
            catch (Exception ex)
            {
                failures.Add($"{attempt.MethodName}: {ex.Message}");
            }
        }

        throw new InvalidOperationException($"Could not insert {label} component '{partPath}'. {string.Join("; ", failures)}");
    }

    private static void TryNameComponent(ComObject component, string label, List<string> warnings)
    {
        try
        {
            component.Set("Name2", label);
            return;
        }
        catch
        {
            try
            {
                component.Set("Name", label);
            }
            catch (Exception ex)
            {
                warnings.Add($"Cassette motor section assembly could not assign deterministic component name '{label}': {ex.Message}");
            }
        }
    }

    private static void TrySetDisplayUnits(ComObject part, List<string> warnings)
    {
        try
        {
            part.CallRaw("SetUnits", 0, 1, 0, 0, false);
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not set motor-section display units to millimeters automatically: {ex.Message}");
        }
    }

    private static void TryRebuild(ComObject model)
    {
        try
        {
            model.CallRaw("ForceRebuild3", false);
        }
        catch
        {
            model.CallRaw("EditRebuild3");
        }
    }

    private void TryCloseAllDocuments(List<string> warnings, string context)
    {
        try
        {
            _connector.CloseAllDocuments();
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks close-all-documents warning {context}: {ex.Message}");
        }
    }
}

public sealed record CassetteMotorSectionBuildOutputs(
    string AssemblyPath,
    string? MotorRotorPartPath,
    string MotorStatorPartPath,
    string? ParasolidPath,
    string? StlPath);
