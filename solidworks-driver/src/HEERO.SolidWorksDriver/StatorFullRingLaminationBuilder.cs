using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

/// <summary>
/// Deprecated COM lamination builder. Full-ring stator laminations must be built in the geometry kernel
/// and released through cad_construction.mode=kernel_geometry_release.
/// </summary>
[Obsolete("Use turboforge geometry build + kernel_geometry_release for stator lamination stack CAD.")]
public sealed class StatorFullRingLaminationBuilder
{
    private const string SeedCutName = "STATOR_SLOT_CUT_SEED";
    private const string PatternSketchName = "STATOR_SLOT_PATTERN_AXIS";

    private readonly SolidWorksConnector _connector;
    private readonly ParasolidExporter _exporter;

    public StatorFullRingLaminationBuilder(SolidWorksConnector connector, ParasolidExporter exporter)
    {
        _connector = connector;
        _exporter = exporter;
    }

    public StatorFullRingLaminationBuildOutputs Build(
        StatorFullRingGeometry geometry,
        MotorSectionParameters section,
        StatorFullRingLaminationOutputPaths paths,
        List<string> warnings)
    {
        Directory.CreateDirectory(paths.OutputDirectory);

        var laminationPart = _connector.CreatePart();
        BuildFullRingLaminationSheetPart(laminationPart, geometry, warnings);
        _exporter.SaveModel(laminationPart, paths.LaminationSheetPart, warnings, "stator full-ring lamination sheet");

        string? parasolidPath = null;
        if (paths.ExportParasolid)
        {
            try
            {
                _exporter.ExportParasolidModel(laminationPart, paths.Parasolid, warnings);
                parasolidPath = paths.Parasolid;
            }
            catch (Exception ex)
            {
                warnings.Add($"Parasolid export skipped for stator full-ring lamination sheet: {ex.Message}");
            }
        }

        var stlPath = _exporter.TryExportStlModel(laminationPart, paths.Stl, warnings);
        var slotSummary = warnings.Any(w => w.Contains("circular pattern created", StringComparison.OrdinalIgnoreCase))
            ? $"annular extrude + {geometry.SlotCount} patterned slot cuts (angle+arc seed profile, mid-plane cut)"
            : warnings.Any(w => w.Contains("Seed slot cut placed", StringComparison.OrdinalIgnoreCase))
                ? "annular extrude + one seed slot cut (angle+arc profile, mid-plane cut)"
                : "annular extrude only (slot cut skipped)";
        warnings.Add(
            $"Stator full-ring lamination sheet built: {slotSummary}, coil construction circles for slot 1 only, " +
            $"sheet thickness {geometry.LaminationSheetThicknessMm:0.###} mm.");

        return new StatorFullRingLaminationBuildOutputs(
            paths.LaminationSheetPart,
            parasolidPath,
            stlPath);
    }

    private static void BuildFullRingLaminationSheetPart(
        ComObject part,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        try
        {
            CreateAnnularLaminationExtrusion(part, geometry);
            CreateSeedSlotCut(part, geometry, warnings);
            CreateSlotCutCircularPattern(part, geometry, warnings);
            AddSeedSlotCoilConstructionCirclesSketch(part, geometry, warnings);
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped full-ring lamination-sheet build: {ex.Message}");
        }

        TryRebuild(part);
    }

    private static void CreateAnnularLaminationExtrusion(ComObject part, StatorFullRingGeometry geometry)
    {
        var section = geometry.Source;
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var halfThickness = CadMath.MmToMeters(geometry.LaminationSheetThicknessMm / 2.0);
        var innerRadius = CadMath.MmToMeters(section.StatorInnerRadiusMm);
        var outerRadius = CadMath.MmToMeters(section.StatorOuterRadiusMm);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadius);
        sketchManager.CallRaw("InsertSketch", true);
        TryNameActiveSketch(part, "STATOR_FULL_RING_LAMINATION_ANNULUS_PROFILE");

        var featureResult = TryFeatureExtrusionSymmetric(featureManager, halfThickness);
        if (featureResult is null)
        {
            throw new InvalidOperationException("SolidWorks could not extrude the stator lamination annulus on the Front plane.");
        }

        featureResult.Set("Name", "STATOR_FULL_RING_LAMINATION_SHEET_IRON_PROFILE");
    }

    private static void CreateSeedSlotCut(
        ComObject part,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var segments = geometry.GetSlotCutSegments(slotIndex: 0);
        var halfCutDepth = CadMath.MmToMeters(geometry.LaminationSheetThicknessMm / 2.0);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        DrawClosedPolylinePolar(sketchManager, geometry.GetSlotCutProfilePointsMm(slotIndex: 0));
        sketchManager.CallRaw("InsertSketch", true);
        TryNameActiveSketch(part, "STATOR_SLOT_CUT_SEED_PROFILE");

        var cutFeature = TryFeatureCutMidPlaneSymmetric(featureManager, part, halfCutDepth);
        if (cutFeature is null)
        {
            throw new InvalidOperationException("SolidWorks could not mid-plane extrude-cut the seed stator slot on the Front plane.");
        }

        cutFeature.Set("Name", SeedCutName);
        var bodyHalfDeg = geometry.SlotHalfAngleAtYokeRad * 180.0 / Math.PI * 2.0;
        var openingHalfDeg = Math.Atan2(geometry.Source.StatorSlotOpeningWidthMm / 2.0, geometry.Source.StatorOuterRadiusMm) * 180.0 / Math.PI * 2.0;
        warnings.Add(
            $"Seed slot cut placed at slot 1 center angle {geometry.GetSlotCenterAngleDeg(0):0.###} deg " +
            $"(angle+arc profile, mid-plane cut): body {bodyHalfDeg:0.###} deg, mouth {openingHalfDeg:0.###} deg, " +
            $"yoke R {geometry.Source.StatorYokeOuterRadiusMm:0.###} mm, shoe-bottom R {geometry.ShoeBottomRadiusMm:0.###} mm.");
        TryRebuild(part);
    }

    private static void CreateSlotCutCircularPattern(
        ComObject part,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        var featureManager = part.GetObject("FeatureManager");
        var extension = part.GetObject("Extension");
        CreatePatternAxisSketch(part, geometry, warnings);

        if (TryCircularPatternCutFeature(part, featureManager, extension, geometry.SlotCount, warnings))
        {
            return;
        }

        warnings.Add(
            $"SolidWorks could not circular-pattern stator slot cut '{SeedCutName}'; only the seed slot remains. " +
            "See Demo Stator lamination piece for the expected annulus + cut + CirPattern workflow.");
    }

    private static void CreatePatternAxisSketch(
        ComObject part,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        try
        {
            var extension = part.GetObject("Extension");
            var sketchManager = part.GetObject("SketchManager");
            var axisLengthMm = geometry.Source.StatorOuterRadiusMm * 1.05;
            var axisLengthMeters = CadMath.MmToMeters(axisLengthMm);

            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            var line = sketchManager.CallRaw("CreateLine", 0.0, 0.0, 0.0, 0.0, axisLengthMeters, 0.0);
            if (line is not null)
            {
                try
                {
                    ComObject.Wrap(line, "SketchSegment").Set("ConstructionGeometry", true);
                }
                catch
                {
                    // Optional.
                }
            }

            sketchManager.CallRaw("InsertSketch", true);
            TryNameActiveSketch(part, PatternSketchName);
            warnings.Add($"Created {PatternSketchName} construction line for slot-cut circular pattern.");
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not create {PatternSketchName}: {ex.Message}");
        }
    }

    private static bool TryCircularPatternCutFeature(
        ComObject part,
        ComObject featureManager,
        ComObject extension,
        int instanceCount,
        List<string> warnings)
    {
        var fullCircleRadians = 2.0 * Math.PI;
        var axisCandidates = new[]
        {
            $"Line1@{PatternSketchName}",
            "Line1@Sketch3",
            "Z Axis",
            "Axis1"
        };

        var selectionAttempts = new (int FeatureMark, int AxisMark)[]
        {
            (4, 1),
            (1, 2),
            (1, 4),
        };

        foreach (var axisName in axisCandidates)
        {
            foreach (var (featureMark, axisMark) in selectionAttempts)
            {
                try
                {
                    part.CallRaw("ClearSelection2", true);
                    var featureSelected = extension.Call<bool>(
                        "SelectByID2",
                        SeedCutName,
                        "BODYFEATURE",
                        0.0,
                        0.0,
                        0.0,
                        false,
                        featureMark,
                        ComObject.NullDispatch,
                        0);
                    var axisSelected = extension.Call<bool>(
                        "SelectByID2",
                        axisName,
                        axisName is "Z Axis" or "Axis1" ? "AXIS" : "EXTSKETCHSEGMENT",
                        0.0,
                        0.0,
                        0.0,
                        true,
                        axisMark,
                        ComObject.NullDispatch,
                        0);

                    if (!featureSelected || !axisSelected)
                    {
                        continue;
                    }

                    var pattern = TryCreateCircularPatternFeature(featureManager, instanceCount, fullCircleRadians);
                    if (pattern is not null)
                    {
                        pattern.Set("Name", "STATOR_SLOT_CUT_CIRCULAR_PATTERN");
                        warnings.Add(
                            $"Stator slot cut circular pattern created with axis '{axisName}' " +
                            $"(feature mark {featureMark}, axis mark {axisMark}) and {instanceCount} instances.");
                        return true;
                    }
                }
                catch (Exception ex)
                {
                    warnings.Add($"Circular pattern attempt with axis '{axisName}' failed: {ex.Message}");
                }
            }
        }

        return false;
    }

    private static ComObject? TryCreateCircularPatternFeature(
        ComObject featureManager,
        int instanceCount,
        double fullCircleRadians)
    {
        var attempts = new (string MethodName, object?[] Args)[]
        {
            ("FeatureCircularPattern4", new object?[] { instanceCount, fullCircleRadians, true, "NULL", false, false, true }),
            ("FeatureCircularPattern5", new object?[]
            {
                instanceCount, fullCircleRadians, false, "NULL", false, true, false, false, false, false, 0, 0.0, "NULL", false
            }),
            ("FeatureCircularPattern3", new object?[] { instanceCount, fullCircleRadians, true, "NULL", false, false }),
            ("FeatureCircularPattern2", new object?[] { instanceCount, fullCircleRadians, true, "NULL", false }),
            ("FeatureCircularPattern", new object?[] { instanceCount, fullCircleRadians, true, "NULL" }),
        };

        foreach (var attempt in attempts)
        {
            try
            {
                var result = featureManager.CallRaw(attempt.MethodName, attempt.Args);
                if (result is null)
                {
                    continue;
                }

                if (result is bool boolResult && !boolResult)
                {
                    continue;
                }

                return ComObject.Wrap(result, attempt.MethodName);
            }
            catch
            {
                // Try next API variant.
            }
        }

        return null;
    }

    private static void AddSeedSlotCoilConstructionCirclesSketch(
        ComObject part,
        StatorFullRingGeometry geometry,
        List<string> warnings)
    {
        try
        {
            var extension = part.GetObject("Extension");
            var sketchManager = part.GetObject("SketchManager");
            var seedCoilCircles = geometry.GetSeedSlotCoilProfileCircles();

            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);

            foreach (var coilCircle in seedCoilCircles)
            {
                DrawConstructionCircle(
                    sketchManager,
                    StatorFullRingGeometry.PolarX(coilCircle.CenterAngleRad, coilCircle.CenterRadiusMm),
                    StatorFullRingGeometry.PolarY(coilCircle.CenterAngleRad, coilCircle.CenterRadiusMm),
                    coilCircle.RadiusMm);
            }

            sketchManager.CallRaw("InsertSketch", true);
            TryNameActiveSketch(part, "STATOR_SLOT_01_COIL_PROFILE_CONSTRUCTION");
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks could not add seed-slot coil-profile construction circles: {ex.Message}");
        }
    }

    private static void DrawClosedPolylinePolar(
        ComObject sketchManager,
        IReadOnlyList<(double AngleRad, double RadiusMm)> polarPointsMm)
    {
        if (polarPointsMm.Count < 3)
        {
            return;
        }

        var points = polarPointsMm
            .Select(point => (
                CadMath.MmToMeters(StatorFullRingGeometry.PolarX(point.AngleRad, point.RadiusMm)),
                CadMath.MmToMeters(StatorFullRingGeometry.PolarY(point.AngleRad, point.RadiusMm))))
            .ToList();

        for (var index = 0; index < points.Count; index++)
        {
            var start = points[index];
            var end = points[(index + 1) % points.Count];
            sketchManager.CallRaw("CreateLine", start.Item1, start.Item2, 0.0, end.Item1, end.Item2, 0.0);
        }
    }

    private static void DrawSlotCutProfile(ComObject sketchManager, IReadOnlyList<StatorSlotCutSegment> segments)
    {
        foreach (var segment in segments)
        {
            switch (segment.Kind)
            {
                case StatorSlotCutSegmentKind.RadialLine:
                    DrawRadialLine(
                        sketchManager,
                        segment.StartAngleRad,
                        segment.StartRadiusMm,
                        segment.EndRadiusMm);
                    break;
                case StatorSlotCutSegmentKind.ConcentricArc:
                    DrawConcentricArc(
                        sketchManager,
                        segment.StartAngleRad,
                        segment.EndAngleRad,
                        segment.StartRadiusMm);
                    break;
            }
        }
    }

    private static void DrawRadialLine(ComObject sketchManager, double angleRad, double startRadiusMm, double endRadiusMm)
    {
        var startX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(angleRad, startRadiusMm));
        var startY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(angleRad, startRadiusMm));
        var endX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(angleRad, endRadiusMm));
        var endY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(angleRad, endRadiusMm));
        sketchManager.CallRaw("CreateLine", startX, startY, 0.0, endX, endY, 0.0);
    }

    private static void DrawConcentricArc(
        ComObject sketchManager,
        double startAngleRad,
        double endAngleRad,
        double radiusMm)
    {
        if (TryDrawConcentricArcSegment(sketchManager, startAngleRad, endAngleRad, radiusMm))
        {
            return;
        }

        if (TryDrawConcentricArcSegment(sketchManager, endAngleRad, startAngleRad, radiusMm))
        {
            return;
        }

        DrawConcentricArcPolylineApproximation(sketchManager, startAngleRad, endAngleRad, radiusMm, segmentCount: 6);
    }

    private static bool TryDrawConcentricArcSegment(
        ComObject sketchManager,
        double startAngleRad,
        double endAngleRad,
        double radiusMm)
    {
        var startX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(startAngleRad, radiusMm));
        var startY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(startAngleRad, radiusMm));
        var endX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(endAngleRad, radiusMm));
        var endY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(endAngleRad, radiusMm));
        var midAngleRad = startAngleRad + NormalizeAngleDelta(endAngleRad - startAngleRad) / 2.0;
        var midX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(midAngleRad, radiusMm));
        var midY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(midAngleRad, radiusMm));

        foreach (var direction in new[] { 1, -1 })
        {
            try
            {
                var segment = sketchManager.CallRaw("CreateArc", startX, startY, 0.0, endX, endY, 0.0, midX, midY, 0.0, direction);
                if (segment is not null)
                {
                    return true;
                }
            }
            catch
            {
                // Try the next direction.
            }

            try
            {
                var segment = sketchManager.CallRaw(
                    "CreateCenterpointArc",
                    0.0,
                    0.0,
                    0.0,
                    startX,
                    startY,
                    0.0,
                    endX,
                    endY,
                    0.0,
                    direction);
                if (segment is not null)
                {
                    return true;
                }
            }
            catch
            {
                // Try the next direction.
            }
        }

        return false;
    }

    private static void DrawConcentricArcPolylineApproximation(
        ComObject sketchManager,
        double startAngleRad,
        double endAngleRad,
        double radiusMm,
        int segmentCount)
    {
        var deltaRad = NormalizeAngleDelta(endAngleRad - startAngleRad);
        for (var index = 0; index < segmentCount; index++)
        {
            var angle1 = startAngleRad + deltaRad * index / segmentCount;
            var angle2 = startAngleRad + deltaRad * (index + 1) / segmentCount;
            var startX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(angle1, radiusMm));
            var startY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(angle1, radiusMm));
            var endX = CadMath.MmToMeters(StatorFullRingGeometry.PolarX(angle2, radiusMm));
            var endY = CadMath.MmToMeters(StatorFullRingGeometry.PolarY(angle2, radiusMm));
            sketchManager.CallRaw("CreateLine", startX, startY, 0.0, endX, endY, 0.0);
        }
    }

    private static double NormalizeAngleDelta(double deltaRad)
    {
        while (deltaRad <= -Math.PI)
        {
            deltaRad += 2.0 * Math.PI;
        }

        while (deltaRad > Math.PI)
        {
            deltaRad -= 2.0 * Math.PI;
        }

        return deltaRad;
    }

    private static ComObject? TryFeatureExtrusionSymmetric(ComObject featureManager, double halfDepthMeters)
    {
        object? featureResult = null;
        try
        {
            featureResult = featureManager.CallRaw(
                "FeatureExtrusion2",
                true,
                false,
                false,
                6,
                6,
                halfDepthMeters,
                halfDepthMeters,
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

        return featureResult is null ? null : ComObject.Wrap(featureResult, "FeatureExtrusion2");
    }

    private static ComObject? TryFeatureCutMidPlaneSymmetric(ComObject featureManager, ComObject part, double halfDepthMeters)
    {
        var failures = new List<string>();
        var fullSheetDepth = halfDepthMeters * 2.0;
        var throughDepth = fullSheetDepth + CadMath.MmToMeters(0.5);
        var attempts = new (int EndCondition1, int EndCondition2, double Depth1, double Depth2, string Label)[]
        {
            (6, 0, fullSheetDepth, 0.0, "mid-plane full sheet"),
            (0, 0, throughDepth, 0.0, "blind through sheet"),
        };

        foreach (var attempt in attempts)
        {
            foreach (var reverse in new[] { false, true })
            {
                foreach (var owner in new[] { featureManager, part })
                {
                    try
                    {
                        return owner.CallObject(
                            "FeatureCut3",
                            true,
                            false,
                            reverse,
                            attempt.EndCondition1,
                            attempt.EndCondition2,
                            attempt.Depth1,
                            attempt.Depth2,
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
                            true,
                            true,
                            true,
                            false,
                            0,
                            0.0,
                            false);
                    }
                    catch (Exception ex)
                    {
                        failures.Add($"{attempt.Label} reverse={reverse}: {ex.Message}");
                    }
                }
            }
        }

        throw new InvalidOperationException($"SolidWorks mid-plane slot cut failed: {string.Join("; ", failures)}");
    }

    private static void DrawConstructionCircle(ComObject sketchManager, double centerXMm, double centerYMm, double radiusMm)
    {
        var centerX = CadMath.MmToMeters(centerXMm);
        var centerY = CadMath.MmToMeters(centerYMm);
        var radius = CadMath.MmToMeters(radiusMm);
        object? segment = null;
        try
        {
            segment = sketchManager.CallRaw("CreateCircleByRadius", centerX, centerY, 0.0, radius);
        }
        catch
        {
            segment = sketchManager.CallRaw("CreateCircle", centerX, centerY, 0.0, centerX + radius, centerY, 0.0);
        }

        if (segment is not null)
        {
            try
            {
                ComObject.Wrap(segment, "SketchSegment").Set("ConstructionGeometry", true);
            }
            catch
            {
                // Optional.
            }
        }
    }

    private static void TrySetDisplayUnits(ComObject part, List<string> warnings)
    {
        try
        {
            part.Set("LengthUnit", 2);
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not set millimeter display units on new part: {ex.Message}");
        }
    }

    private static void TryNameActiveSketch(ComObject part, string name)
    {
        try
        {
            var sketch = part.CallObject("GetActiveSketch2");
            sketch.Set("Name", name);
        }
        catch
        {
            // Naming is optional.
        }
    }

    private static void TryRebuild(ComObject model)
    {
        try
        {
            model.CallRaw("EditRebuild3");
        }
        catch
        {
            model.CallRaw("ForceRebuild3", false);
        }
    }
}

public sealed record StatorFullRingLaminationOutputPaths(
    string OutputDirectory,
    string LaminationSheetPart,
    string Parasolid,
    string Stl,
    bool ExportParasolid);

public sealed record StatorFullRingLaminationBuildOutputs(
    string LaminationSheetPartPath,
    string? ParasolidPath,
    string? StlPath);
