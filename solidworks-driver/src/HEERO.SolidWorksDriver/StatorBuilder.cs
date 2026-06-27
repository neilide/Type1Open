using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class StatorBuilder
{
    private static readonly double[] SpanStations = { 0.0, 0.25, 0.5, 0.75, 1.0 };
    private static readonly string[] GuideNames =
    {
        "Stator_Vane_Guide_Leading_Pressure",
        "Stator_Vane_Guide_Mid_Pressure",
        "Stator_Vane_Guide_Trailing_Pressure",
        "Stator_Vane_Guide_Trailing_Suction",
        "Stator_Vane_Guide_Mid_Suction",
        "Stator_Vane_Guide_Leading_Suction"
    };
    private readonly SolidWorksConnector? _connector;
    private object? _seedVaneBody;

    public StatorBuilder(SolidWorksConnector? connector = null)
    {
        _connector = connector;
    }

    public void BuildStatorPart(
        ComObject part,
        StageRowParameters row,
        List<string> warnings,
        PhysicalAssemblyParameters? physicalAssembly = null)
    {
        _seedVaneBody = null;
        TrySetDisplayUnits(part, warnings);
        var supportDepth = CadMath.MmToMeters(CalculateSupportRingDepthMm(row));
        ValidateStatorEnvelope(row, warnings);
        CreateLoftedSeedVane(part, row, warnings);
        PatternSeedVane(part, row, warnings);
        CreateCasingBand(part, row, supportDepth);
        if (physicalAssembly?.Enabled == true && physicalAssembly.InnerShroud.Enabled)
        {
            CreateInnerShroud(part, row, physicalAssembly.InnerShroud, warnings);
        }

        CheckStatorBodyRoles(part, row, warnings, physicalAssembly);
        part.CallRaw("ForceRebuild3", false);
        warnings.Add($"Stage {row.StageIndex:00} stator row created as blade-only lofted vane copies plus a separately-added outer support ring.");
    }

    private static void TrySetDisplayUnits(ComObject part, List<string> warnings)
    {
        try
        {
            part.CallRaw("SetUnits", 0, 1, 0, 0, false);
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not set stator display units to millimeters automatically: {ex.Message}");
        }
    }

    private static void CreateCasingBand(ComObject part, StageRowParameters row, double supportDepth)
    {
        var stator = row.Stator;
        var innerRadius = CadMath.MmToMeters(stator.CasingInnerRadiusMm);
        var outerRadius = CadMath.MmToMeters(stator.CasingOuterRadiusMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadius);
        TryNameActiveSketch(part, $"COMP_STAGE_{row.StageIndex:00}_STATOR_CASING_BAND_PROFILE");
        sketchManager.CallRaw("InsertSketch", true);

        var feature = CreateExtrusion(featureManager, supportDepth, merge: false, centered: true);
        feature.Set("Name", $"COMP_STAGE_{row.StageIndex:00}_STATOR_SUPPORT_RING");
    }

    private static void CreateInnerShroud(
        ComObject part,
        StageRowParameters row,
        InnerShroudParameters innerShroud,
        List<string> warnings)
    {
        var stator = row.Stator;
        var innerRadiusMm = innerShroud.InnerRadiusMm;
        var outerRadiusMm = stator.HubRadiusMm - innerShroud.OuterClearanceToStatorHubMm;
        if (outerRadiusMm <= innerRadiusMm)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} stator inner shroud outer radius {outerRadiusMm:0.###} mm is not greater than inner radius {innerRadiusMm:0.###} mm.");
        }

        var innerRadius = CadMath.MmToMeters(innerRadiusMm);
        var outerRadius = CadMath.MmToMeters(outerRadiusMm);
        var depth = CadMath.MmToMeters(innerShroud.AxialDepthMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadius);
        TryNameActiveSketch(part, $"COMP_STAGE_{row.StageIndex:00}_STATOR_INNER_SHROUD_PROFILE");
        sketchManager.CallRaw("InsertSketch", true);

        var feature = CreateExtrusion(featureManager, depth, merge: false, centered: true);
        feature.Set("Name", $"COMP_STAGE_{row.StageIndex:00}_STATOR_INNER_SHROUD");
        warnings.Add($"Stage {row.StageIndex:00} stator inner shroud added after vane copying: inner/outer radius {innerRadiusMm:0.###}/{outerRadiusMm:0.###} mm.");
    }

    private void CreateLoftedSeedVane(ComObject part, StageRowParameters row, List<string> warnings)
    {
        var namePrefix = $"COMP_STAGE_{row.StageIndex:00}_STATOR_SEED_VANE";
        var sections = SpanStations
            .Select(station => CreateSectionSketch(part, row, station, namePrefix))
            .ToArray();
        var guideNames = CreateGuideSplines(part, sections, namePrefix);
        SelectLoftInputs(part, sections, guideNames, warnings);

        var loft = TryCreateLoft(part, warnings);
        if (loft is null)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} stator seed vane loft failed.");
        }

        loft.Set("Name", $"{namePrefix}_Loft");
        _seedVaneBody = TryCaptureSeedVaneBody(part, warnings, namePrefix);
        if (_seedVaneBody is null)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} stator seed vane body could not be captured after loft creation.");
        }
    }

    private void PatternSeedVane(ComObject part, StageRowParameters row, List<string> warnings)
    {
        if (_connector is null)
        {
            warnings.Add($"Stage {row.StageIndex:00} stator copied-body pattern skipped because no SolidWorks connector was available.");
            return;
        }

        if (_seedVaneBody is null)
        {
            warnings.Add($"Stage {row.StageIndex:00} stator copied-body pattern skipped because no seed vane body was captured.");
            return;
        }

        var createdCount = 1;
        for (var index = 1; index < row.Stator.VaneCount; index++)
        {
            var angle = 2.0 * Math.PI * index / row.Stator.VaneCount;
            var copiedBody = ComObject.Wrap(
                _seedVaneBody.GetType().InvokeMember(
                    "Copy",
                    System.Reflection.BindingFlags.InvokeMethod,
                    null,
                    _seedVaneBody,
                    Array.Empty<object>()),
                "Body2.Copy");
            var transform = _connector.CreateTransform(BuildRotationZTransform(angle));
            var transformed = copiedBody.Call<bool>("ApplyTransform", transform.Raw);
            if (!transformed)
            {
                warnings.Add($"Stage {row.StageIndex:00} stator copied-body vane pattern stopped at instance {index + 1}: Body2.ApplyTransform returned false.");
                break;
            }

            var feature = part.CallObject("CreateFeatureFromBody3", copiedBody.Raw, false, 0);
            try
            {
                feature.Set("Name", $"COMP_STAGE_{row.StageIndex:00}_STATOR_VANE_COPY_{index + 1:000}");
            }
            catch
            {
                // Feature naming is helpful but not required for geometry creation.
            }

            createdCount++;
        }

        part.CallRaw("ForceRebuild3", false);
        warnings.Add($"Stage {row.StageIndex:00} lofted stator vane copied-body pattern created {createdCount} vane bodies including the seed body.");
    }

    private static ComObject CreateExtrusion(ComObject featureManager, double depth, bool merge = true, bool centered = false)
    {
        var firstDepth = centered ? depth / 2.0 : depth;
        var secondEndCondition = centered ? 6 : 0;
        var secondDepth = centered ? depth / 2.0 : 0.0;
        return featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
            secondEndCondition,
            firstDepth,
            secondDepth,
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
            merge,
            true,
            true,
            0,
            0.0,
            false);
    }

    private static void DrawClosedPolyline(ComObject sketchManager, IReadOnlyList<Point3> points)
    {
        for (var index = 0; index < points.Count; index++)
        {
            var start = points[index];
            var end = points[(index + 1) % points.Count];
            sketchManager.CallRaw("CreateLine", start.X, start.Y, start.Z, end.X, end.Y, end.Z);
        }
    }

    private static double CalculateSupportRingDepthMm(StageRowParameters row)
    {
        var stator = row.Stator;
        var stagger = CadMath.DegreesToRadians(stator.StaggerDeg);
        var chordAxialProjection = Math.Abs(Math.Cos(stagger)) * stator.ChordMm;
        var thicknessAxialProjection = Math.Abs(Math.Sin(stagger)) * stator.ThicknessMm;
        var sweepRange = stator.AxialThicknessMm * 0.15;
        return Math.Max(stator.AxialThicknessMm, chordAxialProjection + thicknessAxialProjection + sweepRange + 2.0);
    }

    private static void ValidateStatorEnvelope(StageRowParameters row, List<string> warnings)
    {
        var stator = row.Stator;
        if (stator.TipRadiusMm > stator.CasingInnerRadiusMm)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} stator vane tip radius {stator.TipRadiusMm:0.###} mm is outside support ring inner radius {stator.CasingInnerRadiusMm:0.###} mm.");
        }

        if (Math.Abs(stator.TipRadiusMm - stator.CasingInnerRadiusMm) < 1e-6)
        {
            warnings.Add($"Stage {row.StageIndex:00} stator vane tips terminate at the support ring inner radius; support ring is added after vane copying so it is not patterned with the vanes.");
        }

        var supportDepthMm = CalculateSupportRingDepthMm(row);
        if (supportDepthMm > stator.AxialThicknessMm)
        {
            warnings.Add($"Stage {row.StageIndex:00} stator support ring axial depth increased from {stator.AxialThicknessMm:0.###} mm to {supportDepthMm:0.###} mm to contain the lofted vane axial envelope.");
        }
    }

    private static void CheckStatorBodyRoles(
        ComObject part,
        StageRowParameters row,
        List<string> warnings,
        PhysicalAssemblyParameters? physicalAssembly = null)
    {
        try
        {
            var bodies = part.CallRaw("GetBodies2", 0, false);
            if (bodies is not Array bodyArray)
            {
                warnings.Add($"Stage {row.StageIndex:00} stator body-role check could not read solid bodies.");
                return;
            }

            var expectedMinimum = row.Stator.VaneCount + 1;
            if (physicalAssembly?.Enabled == true && physicalAssembly.InnerShroud.Enabled)
            {
                expectedMinimum++;
            }

            if (bodyArray.Length < expectedMinimum)
            {
                warnings.Add($"Stage {row.StageIndex:00} stator body-role check found {bodyArray.Length} solid body/bodies; expected at least {expectedMinimum} blade/support-ring/shroud bodies.");
                return;
            }

            var extraBodies = physicalAssembly?.Enabled == true && physicalAssembly.InnerShroud.Enabled
                ? "support ring and inner shroud"
                : "support ring";
            warnings.Add($"Stage {row.StageIndex:00} stator body-role check passed: blade-only vane bodies were generated before the separately-added {extraBodies} ({bodyArray.Length} solid bodies).");
        }
        catch (Exception ex)
        {
            warnings.Add($"Stage {row.StageIndex:00} stator body-role check failed: {ex.Message}");
        }
    }

    private static StatorSection CreateSectionSketch(ComObject part, StageRowParameters row, double spanFraction, string namePrefix)
    {
        var stator = row.Stator;
        var sectionName = $"{namePrefix}_Section_{spanFraction:0.00}".Replace(".", "_");
        var radiusMm = CadMath.Lerp(stator.HubRadiusMm, Math.Max(stator.TipRadiusMm, stator.CasingInnerRadiusMm), spanFraction);
        var radius = CadMath.MmToMeters(radiusMm);
        var chord = CadMath.MmToMeters(stator.ChordMm);
        var maxPitch = 2.0 * Math.PI * radius / stator.VaneCount;
        var thickness = Math.Min(CadMath.MmToMeters(stator.ThicknessMm), maxPitch * 0.18);
        var edgeThickness = Math.Min(thickness * 0.45, Math.Max(CadMath.MmToMeters(0.35), thickness * 0.18));
        var stagger = CadMath.DegreesToRadians(stator.StaggerDeg);
        var axialSweep = CadMath.MmToMeters(stator.AxialThicknessMm * 0.15 * (spanFraction - 0.5));
        var center = new Point3(radius, 0.0, axialSweep);
        var chordVector = new Point3(0.0, Math.Sin(stagger), Math.Cos(stagger));
        var thicknessVector = new Point3(0.0, -Math.Cos(stagger), Math.Sin(stagger));
        var leadingCenter = center - (chordVector * (chord / 2.0));
        var trailingCenter = center + (chordVector * (chord / 2.0));
        var leadingPressure = leadingCenter + (thicknessVector * (edgeThickness / 2.0));
        var midPressure = center + (thicknessVector * (thickness / 2.0));
        var trailingPressure = trailingCenter + (thicknessVector * (edgeThickness / 2.0));
        var trailingSuction = trailingCenter - (thicknessVector * (edgeThickness / 2.0));
        var midSuction = center - (thicknessVector * (thickness / 2.0));
        var leadingSuction = leadingCenter - (thicknessVector * (edgeThickness / 2.0));
        var sketchManager = part.GetObject("SketchManager");

        CreateOffsetPlane(part, $"{sectionName}_Plane", radius);
        part.CallRaw("ClearSelection2", true);
        sketchManager.CallRaw("Insert3DSketch", true);
        DrawClosedSpline(
            sketchManager,
            new[] { leadingPressure, midPressure, trailingPressure, trailingSuction, midSuction, leadingSuction });
        TryNameActiveSketch(part, sectionName);
        sketchManager.CallRaw("Insert3DSketch", true);

        return new StatorSection(
            sectionName,
            leadingPressure,
            midPressure,
            trailingPressure,
            trailingSuction,
            midSuction,
            leadingSuction);
    }

    private static void CreateOffsetPlane(ComObject part, string planeName, double offsetMeters)
    {
        var extension = part.GetObject("Extension");
        var featureManager = part.GetObject("FeatureManager");

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Right Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        var plane = featureManager.CallObject("InsertRefPlane", 8, offsetMeters, 0, 0, 0, 0);
        plane.Set("Name", planeName);
    }

    private static string[] CreateGuideSplines(ComObject part, IReadOnlyList<StatorSection> sections, string namePrefix)
    {
        var guidePointSets = new[]
        {
            sections.Select(section => section.LeadingPressure).ToArray(),
            sections.Select(section => section.MidPressure).ToArray(),
            sections.Select(section => section.TrailingPressure).ToArray(),
            sections.Select(section => section.TrailingSuction).ToArray(),
            sections.Select(section => section.MidSuction).ToArray(),
            sections.Select(section => section.LeadingSuction).ToArray()
        };
        var guideNames = GuideNames.Select(guideName => $"{namePrefix}_{guideName}").ToArray();

        for (var index = 0; index < guidePointSets.Length; index++)
        {
            CreateGuideSpline(part, guideNames[index], guidePointSets[index]);
        }

        return guideNames;
    }

    private static void CreateGuideSpline(ComObject part, string name, IReadOnlyList<Point3> points)
    {
        var sketchManager = part.GetObject("SketchManager");
        part.CallRaw("ClearSelection2", true);
        sketchManager.CallRaw("Insert3DSketch", true);
        sketchManager.CallObject("CreateSpline2", Flatten(points), false);
        TryNameActiveSketch(part, name);
        sketchManager.CallRaw("Insert3DSketch", true);
    }

    private static void SelectLoftInputs(
        ComObject part,
        IReadOnlyList<StatorSection> sections,
        IReadOnlyList<string> guideNames,
        List<string> warnings)
    {
        var extension = part.GetObject("Extension");
        var selectionManager = part.GetObject("SelectionManager");
        var profileObjects = sections
            .Select(section => CaptureSelectedObject(part, extension, selectionManager, section.Name, "SKETCH"))
            .ToArray();
        var guideObjects = guideNames
            .Select(guideName => CaptureGuideCurveObject(part, extension, selectionManager, guideName, warnings))
            .ToArray();

        part.CallRaw("ClearSelection2", true);
        MultiSelectWithMark(extension, selectionManager, profileObjects, append: false, mark: 1, expectedLabel: "stator loft profiles");
        MultiSelectWithMark(extension, selectionManager, guideObjects, append: true, mark: 2, expectedLabel: "stator loft guide curves");
        extension.CallRaw("SelectByID2", "Unknown", "SELOBJGROUP", 0.0, 0.0, 0.0, true, 2, ComObject.NullDispatch, 0);
    }

    private static object CaptureGuideCurveObject(
        ComObject part,
        ComObject extension,
        ComObject selectionManager,
        string guideName,
        List<string> warnings)
    {
        try
        {
            return CaptureSelectedObject(part, extension, selectionManager, $"Spline1@{guideName}", "EXTSKETCHSEGMENT");
        }
        catch
        {
            warnings.Add($"Captured whole stator guide sketch '{guideName}' because its spline segment name was not resolved.");
            return CaptureSelectedObject(part, extension, selectionManager, guideName, "SKETCH");
        }
    }

    private static object CaptureSelectedObject(
        ComObject part,
        ComObject extension,
        ComObject selectionManager,
        string name,
        string objectType)
    {
        part.CallRaw("ClearSelection2", true);
        var selected = extension.Call<bool>(
            "SelectByID2",
            name,
            objectType,
            0.0,
            0.0,
            0.0,
            false,
            0,
            ComObject.NullDispatch,
            0);

        if (!selected)
        {
            throw new InvalidOperationException($"SolidWorks could not select '{name}' as {objectType}.");
        }

        return selectionManager.CallRaw("GetSelectedObject6", 1, -1)
            ?? throw new InvalidOperationException($"SolidWorks selection manager did not return '{name}'.");
    }

    private static void MultiSelectWithMark(
        ComObject extension,
        ComObject selectionManager,
        IReadOnlyList<object> objects,
        bool append,
        int mark,
        string expectedLabel)
    {
        var selectData = selectionManager.CallObject("CreateSelectData");
        selectData.Set("Mark", mark);
        var dispatchObjects = objects
            .Select(selectedObject => new System.Runtime.InteropServices.DispatchWrapper(selectedObject))
            .ToArray();
        var selectedCount = extension.Call<int>("MultiSelect2", dispatchObjects, append, selectData.Raw);
        if ((!append && selectedCount != objects.Count) || (append && selectedCount < objects.Count))
        {
            throw new InvalidOperationException($"SolidWorks selected {selectedCount} of {objects.Count} {expectedLabel}.");
        }
    }

    private static ComObject? TryCreateLoft(ComObject part, List<string> warnings)
    {
        var featureManager = part.GetObject("FeatureManager");
        var attempts = new (string Label, object?[] Args)[]
        {
            (
                "macro defaults",
                new object?[] { false, true, true, 0.0, (short)0, (short)0, 0.0, 0.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 3 }
            ),
            (
                "default constraints",
                new object?[] { false, true, false, 1.0, (short)6, (short)6, 1.0, 1.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 0 }
            ),
            (
                "default constraints global guide",
                new object?[] { false, true, false, 1.0, (short)6, (short)6, 1.0, 1.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 3 }
            )
        };

        var failures = new List<string>();
        foreach (var attempt in attempts)
        {
            try
            {
                return featureManager.CallObject("InsertProtrusionBlend2", attempt.Args);
            }
            catch (Exception ex)
            {
                failures.Add($"{attempt.Label}: {ex.Message}");
            }
        }

        warnings.Add($"Stator vane loft failed: {string.Join("; ", failures)}");
        return null;
    }

    private static object? TryCaptureSeedVaneBody(ComObject part, List<string> warnings, string namePrefix)
    {
        try
        {
            var bodies = part.CallRaw("GetBodies2", 0, false);
            if (bodies is Array bodyArray && bodyArray.Length > 0)
            {
                return bodyArray.GetValue(bodyArray.Length - 1);
            }

            warnings.Add($"Seed stator vane body capture for {namePrefix} returned no solid bodies.");
            return null;
        }
        catch (Exception ex)
        {
            warnings.Add($"Seed stator vane body capture for {namePrefix} failed: {ex.Message}");
            return null;
        }
    }

    private static void DrawClosedSpline(ComObject sketchManager, IReadOnlyList<Point3> points)
    {
        sketchManager.CallObject("CreateSpline2", FlattenClosed(points), false);
    }

    private static double[] Flatten(IReadOnlyList<Point3> points)
    {
        var coordinates = new double[points.Count * 3];
        for (var index = 0; index < points.Count; index++)
        {
            coordinates[index * 3] = points[index].X;
            coordinates[index * 3 + 1] = points[index].Y;
            coordinates[index * 3 + 2] = points[index].Z;
        }

        return coordinates;
    }

    private static double[] FlattenClosed(IReadOnlyList<Point3> points)
    {
        if (points.Count == 0)
        {
            return Array.Empty<double>();
        }

        var closedPoints = points.Concat(new[] { points[0] }).ToArray();
        return Flatten(closedPoints);
    }

    private static double[] BuildRotationZTransform(double angle)
    {
        var cos = Math.Cos(angle);
        var sin = Math.Sin(angle);

        return new[]
        {
            cos, -sin, 0.0,
            sin, cos, 0.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 0.0,
            1.0,
            0.0, 0.0, 0.0
        };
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
            // Feature creation is the authoritative success check; naming is for tree readability.
        }
    }

    private sealed record StatorSection(
        string Name,
        Point3 LeadingPressure,
        Point3 MidPressure,
        Point3 TrailingPressure,
        Point3 TrailingSuction,
        Point3 MidSuction,
        Point3 LeadingSuction);
}
