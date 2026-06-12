using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class BladeBuilder
{
    private static readonly double[] SpanStations = { -0.04, 0.0, 0.25, 0.5, 0.75, 1.0 };
    private static readonly string[] GuideNames =
    {
        "Blade_Guide_Leading_Pressure",
        "Blade_Guide_Mid_Pressure",
        "Blade_Guide_Trailing_Pressure",
        "Blade_Guide_Trailing_Suction",
        "Blade_Guide_Mid_Suction",
        "Blade_Guide_Leading_Suction"
    };
    private ComObject? _seedBladeFeature;

    public void BuildBladePart(ComObject part, BuildRequest request, List<string> warnings)
    {
        CreateBlade(part, request, warnings);
        CreateDovetailRoot(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void CreateBlade(ComObject part, BuildRequest request, List<string> warnings)
    {
        var sections = new List<BladeSection>();

        foreach (var station in SpanStations)
        {
            sections.Add(CreateSectionSketch(part, request, station));
        }

        CreateGuideSplines(part, sections);
        SelectLoftInputs(part, sections, warnings);

        var loft = TryCreateLoft(part, warnings);
        if (loft is null)
        {
            loft = CreateFallbackExtrudedBlade(part, request, warnings);
        }

        if (loft is null)
        {
            throw new InvalidOperationException("SolidWorks could not create the blade feature from the generated section sketches.");
        }

        loft.Set("Name", "Blade_Loft");
        _seedBladeFeature = loft;
        TryAddRootFillet(part, request.Rotor.Blade.RootFilletMm, warnings);
    }

    private static void CreateDovetailRoot(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rotor = request.Rotor;
        var attachment = request.BladeAttachment;
        var hubRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
        var diskThickness = CadMath.MmToMeters(rotor.DiskThicknessMm);
        var depth = CadMath.MmToMeters(attachment.DovetailDepthMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");

        try
        {
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            DrawClosedPolyline(part, BuildBowTieRootProfile(request, hubRadius, depth));
            TryNameActiveSketch(part, "Blade_Dovetail_Root_Profile");
            sketchManager.CallRaw("InsertSketch", true);

            var root = part.GetObject("FeatureManager").CallObject(
                "FeatureExtrusion2",
                true,
                false,
                false,
                6,
                0,
                diskThickness,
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
                true,
                true,
                true,
                0,
                0.0,
                false);
            root.Set("Name", "Blade_Dovetail_Root");
        }
        catch (Exception ex)
        {
            warnings.Add($"Blade dovetail root creation failed: {ex.Message}");
        }
    }

    private static IReadOnlyList<Point3> BuildBowTieRootProfile(BuildRequest request, double hubRadius, double depth)
    {
        var attachment = request.BladeAttachment;
        var outerHalfWidth = CadMath.MmToMeters(attachment.DovetailBaseWidthMm) / 2.0;
        var waistHalfWidth = CadMath.MmToMeters(attachment.DovetailNeckWidthMm) / 2.0;
        var innerHalfWidth = outerHalfWidth;
        var waistRadius = hubRadius - (depth * 0.5);
        var innerRadius = hubRadius - depth;
        var profile = new List<Point3>();

        AddHubContactArc(profile, hubRadius, -outerHalfWidth, outerHalfWidth);
        profile.Add(new Point3(waistRadius, waistHalfWidth, 0.0));
        profile.Add(new Point3(innerRadius, innerHalfWidth, 0.0));
        profile.Add(new Point3(innerRadius, -innerHalfWidth, 0.0));
        profile.Add(new Point3(waistRadius, -waistHalfWidth, 0.0));

        return profile;
    }

    private static void AddHubContactArc(List<Point3> profile, double hubRadius, double startTangent, double endTangent)
    {
        const int steps = 8;
        for (var step = 0; step <= steps; step++)
        {
            var tangentOffset = CadMath.Lerp(startTangent, endTangent, (double)step / steps);
            var radialDistance = Math.Sqrt(Math.Max(0.0, (hubRadius * hubRadius) - (tangentOffset * tangentOffset)));
            profile.Add(new Point3(radialDistance, tangentOffset, 0.0));
        }
    }

    public void PatternBlade(ComObject part, int bladeCount, List<string> warnings)
    {
        if (bladeCount <= 1)
        {
            return;
        }

        var phase = "starting circular pattern";
        try
        {
            phase = "ensuring rotor axis";
            var rotorAxis = EnsureRotorAxis(part);
            var extension = part.GetObject("Extension");
            var selectionManager = part.GetObject("SelectionManager");
            var featureManager = part.GetObject("FeatureManager");
            if (_seedBladeFeature is null)
            {
                warnings.Add("Blade circular pattern skipped because no seed blade feature was created.");
                return;
            }

            phase = "selecting circular pattern seed feature";
            part.CallRaw("ClearSelection2", true);
            MultiSelectWithMark(
                extension,
                selectionManager,
                new[] { _seedBladeFeature.Raw },
                append: false,
                mark: 4,
                expectedLabel: "circular pattern seed feature");
            phase = "selecting circular pattern axis";
            MultiSelectWithMark(
                extension,
                selectionManager,
                new[] { rotorAxis.Raw },
                append: true,
                mark: 1,
                expectedLabel: "circular pattern axis");

            phase = "creating circular pattern feature";
            var pattern = TryCreateCircularPattern(featureManager, bladeCount);
            if (pattern is not null)
            {
                try
                {
                    pattern.Set("Name", "Blade_Circular_Pattern");
                }
                catch (Exception ex)
                {
                    warnings.Add($"Blade circular pattern was created, but could not be renamed automatically: {ex.Message}");
                }
            }
        }
        catch (Exception ex)
        {
            warnings.Add($"Blade circular pattern failed while {phase}; the seed blade was left in the model: {ex.Message}");
        }
    }

    private static ComObject? TryCreateCircularPattern(ComObject featureManager, int bladeCount)
    {
        var fullCircleRadians = 2.0 * Math.PI;
        var attempts = new (string MethodName, object?[] Args)[]
        {
            (
                "FeatureCircularPattern4",
                new object?[] { bladeCount, fullCircleRadians, true, "NULL", false, false, true }
            ),
            (
                "FeatureCircularPattern3",
                new object?[] { bladeCount, fullCircleRadians, true, "NULL", false, false }
            ),
            (
                "FeatureCircularPattern2",
                new object?[] { bladeCount, fullCircleRadians, true, "NULL", false }
            ),
            (
                "FeatureCircularPattern",
                new object?[] { bladeCount, fullCircleRadians, true, "NULL" }
            ),
            (
                "FeatureCircularPattern5",
                new object?[]
                {
                    bladeCount, fullCircleRadians, true, "NULL", false, false, false, false, false, false, 0, 0.0, "NULL", false
                }
            )
        };

        var failures = new List<string>();
        foreach (var attempt in attempts)
        {
            try
            {
                var result = featureManager.CallRaw(attempt.MethodName, attempt.Args);
                if (result is null)
                {
                    failures.Add($"{attempt.MethodName}: SolidWorks returned null.");
                    continue;
                }

                if (result is bool boolResult)
                {
                    if (boolResult)
                    {
                        return null;
                    }

                    failures.Add($"{attempt.MethodName}: SolidWorks returned false.");
                    continue;
                }

                return ComObject.Wrap(result, attempt.MethodName);
            }
            catch (Exception ex)
            {
                failures.Add($"{attempt.MethodName}: {ex.Message}");
            }
        }

        throw new InvalidOperationException($"No SolidWorks circular pattern API variant succeeded. {string.Join("; ", failures)}");
    }

    private static BladeSection CreateSectionSketch(ComObject part, BuildRequest request, double spanFraction)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;
        var sectionName = spanFraction switch
        {
            < 0.0 => "Blade_Section_Root_Foot",
            0.0 => "Blade_Section_Root",
            0.25 => "Blade_Section_25",
            0.5 => "Blade_Section_50",
            0.75 => "Blade_Section_75",
            1.0 => "Blade_Section_Tip",
            _ => $"Blade_Section_{spanFraction:0.00}"
        };
        var planeName = $"{sectionName}_Plane";

        var airfoilSpan = Math.Clamp(spanFraction, 0.0, 1.0);
        var radiusMm = CadMath.Lerp(rotor.HubRadiusMm, rotor.TipRadiusMm - blade.TipClearanceMm, spanFraction);
        var chordMm = CadMath.Lerp(blade.RootChordMm, blade.TipChordMm, airfoilSpan);
        var thicknessMm = CadMath.Lerp(blade.RootThicknessMm, blade.TipThicknessMm, airfoilSpan);

        if (spanFraction < 0.0)
        {
            chordMm *= 1.08;
            thicknessMm *= 1.25;
        }

        var radius = CadMath.MmToMeters(radiusMm);
        var chord = CadMath.MmToMeters(chordMm);
        var thickness = CadMath.MmToMeters(thicknessMm);
        var edgeThickness = Math.Min(thickness * 0.45, Math.Max(CadMath.MmToMeters(0.4), thickness * 0.18));
        var stagger = CadMath.DegreesToRadians(CadMath.Lerp(blade.RootStaggerDeg, blade.TipStaggerDeg, airfoilSpan));
        var sweep = CadMath.MmToMeters(blade.SweepMm * airfoilSpan);
        var lean = Math.Tan(CadMath.DegreesToRadians(blade.LeanDeg)) * CadMath.MmToMeters(rotor.TipRadiusMm - rotor.HubRadiusMm) * airfoilSpan;

        var center = new Point3(radius, lean, sweep);
        var chordVector = new Point3(0, Math.Sin(stagger), Math.Cos(stagger));
        var thicknessVector = new Point3(0, -Math.Cos(stagger), Math.Sin(stagger));

        var leadingCenter = center - chordVector * (chord / 2.0);
        var trailingCenter = center + chordVector * (chord / 2.0);
        var leadingPressure = leadingCenter + thicknessVector * (edgeThickness / 2.0);
        var midPressure = center + thicknessVector * (thickness / 2.0);
        var trailingPressure = trailingCenter + thicknessVector * (edgeThickness / 2.0);
        var trailingSuction = trailingCenter - thicknessVector * (edgeThickness / 2.0);
        var midSuction = center - thicknessVector * (thickness / 2.0);
        var leadingSuction = leadingCenter - thicknessVector * (edgeThickness / 2.0);

        CreateOffsetPlane(part, planeName, radius);

        var sketchManager = part.GetObject("SketchManager");
        part.CallRaw("ClearSelection2", true);
        sketchManager.CallRaw("Insert3DSketch", true);
        DrawClosedSpline(
            part,
            new[] { leadingPressure, midPressure, trailingPressure, trailingSuction, midSuction, leadingSuction });
        TryNameActiveSketch(part, sectionName);
        sketchManager.CallRaw("Insert3DSketch", true);

        return new BladeSection(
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

    private static void CreateGuideSplines(ComObject part, IReadOnlyList<BladeSection> sections)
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

        for (var index = 0; index < guidePointSets.Length; index++)
        {
            CreateGuideSpline(part, GuideNames[index], guidePointSets[index]);
        }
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

    private static void SelectGuideCurve(ComObject extension, string guideName, List<string> warnings)
    {
        var selected = extension.Call<bool>(
            "SelectByID2",
            $"Spline1@{guideName}",
            "EXTSKETCHSEGMENT",
            0.0,
            0.0,
            0.0,
            true,
            2,
            ComObject.NullDispatch,
            0);

        if (selected)
        {
            return;
        }

        selected = extension.Call<bool>(
            "SelectByID2",
            guideName,
            "SKETCH",
            0.0,
            0.0,
            0.0,
            true,
            2,
            ComObject.NullDispatch,
            0);

        if (!selected)
        {
            throw new InvalidOperationException($"SolidWorks could not select loft guide curve '{guideName}'.");
        }

        warnings.Add($"Selected whole guide sketch '{guideName}' because its spline segment name was not resolved.");
    }

    private static void SelectLoftInputs(ComObject part, IReadOnlyList<BladeSection> sections, List<string> warnings)
    {
        var extension = part.GetObject("Extension");
        var selectionManager = part.GetObject("SelectionManager");
        var profileObjects = sections
            .Select(section => CaptureSelectedObject(part, extension, selectionManager, section.Name, "SKETCH"))
            .ToArray();
        var guideObjects = GuideNames
            .Select(guideName => CaptureGuideCurveObject(part, extension, selectionManager, guideName, warnings))
            .ToArray();

        part.CallRaw("ClearSelection2", true);
        MultiSelectWithMark(extension, selectionManager, profileObjects, append: false, mark: 1, expectedLabel: "loft profiles");
        MultiSelectWithMark(extension, selectionManager, guideObjects, append: true, mark: 2, expectedLabel: "loft guide curves");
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
            warnings.Add($"Captured whole guide sketch '{guideName}' because its spline segment name was not resolved.");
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

    private static void DrawClosedPolyline(ComObject part, IReadOnlyList<Point3> points)
    {
        var sketchManager = part.GetObject("SketchManager");
        for (var index = 0; index < points.Count; index++)
        {
            var start = points[index];
            var end = points[(index + 1) % points.Count];
            sketchManager.CallRaw("CreateLine", start.X, start.Y, start.Z, end.X, end.Y, end.Z);
        }
    }

    private static void DrawClosedSpline(ComObject part, IReadOnlyList<Point3> points)
    {
        var sketchManager = part.GetObject("SketchManager");
        sketchManager.CallObject("CreateSpline2", FlattenClosed(points), false);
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
            // SolidWorks may preserve its generated sketch name. Selection later will fail loudly if naming failed.
        }
    }

    private static ComObject? TryCreateLoft(ComObject part, List<string> warnings)
    {
        var featureManager = part.GetObject("FeatureManager");
        var attempts = new (string Label, object?[] Args)[]
        {
            (
                "macro defaults",
                new object?[]
                {
                    false, true, true, 0.0, (short)0, (short)0, 0.0, 0.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 3
                }
            ),
            (
                "default constraints",
                new object?[]
                {
                    false, true, false, 1.0, (short)6, (short)6, 1.0, 1.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 0
                }
            ),
            (
                "default constraints global guide",
                new object?[]
                {
                    false, true, false, 1.0, (short)6, (short)6, 1.0, 1.0, true, true, false, 0.0, 0.0, (short)0, true, true, true, 3
                }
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

        warnings.Add($"Blade loft failed: {string.Join("; ", failures)}");
        return null;
    }

    private static ComObject? CreateFallbackExtrudedBlade(ComObject part, BuildRequest request, List<string> warnings)
    {
        try
        {
            warnings.Add("Blade loft returned no feature; using simplified extruded blade fallback.");

            var rotor = request.Rotor;
            var blade = rotor.Blade;
            var rootRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
            var tipRadius = CadMath.MmToMeters(rotor.TipRadiusMm - blade.TipClearanceMm);
            var rootChord = CadMath.MmToMeters(blade.RootChordMm);
            var tipChord = CadMath.MmToMeters(blade.TipChordMm);
            var extrusionDepth = CadMath.MmToMeters(Math.Max(blade.RootThicknessMm, blade.TipThicknessMm));
            var extension = part.GetObject("Extension");
            var sketchManager = part.GetObject("SketchManager");
            var featureManager = part.GetObject("FeatureManager");

            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            DrawClosedPolyline(
                part,
                new[]
                {
                    new Point3(rootRadius, -rootChord / 2.0, 0.0),
                    new Point3(tipRadius, -tipChord / 2.0, 0.0),
                    new Point3(tipRadius, tipChord / 2.0, 0.0),
                    new Point3(rootRadius, rootChord / 2.0, 0.0)
                });
            TryNameActiveSketch(part, "Blade_Fallback_Profile");
            sketchManager.CallRaw("InsertSketch", true);

            return featureManager.CallObject(
                "FeatureExtrusion2",
                true,
                false,
                false,
                6,
                0,
                extrusionDepth,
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
                true,
                true,
                true,
                0,
                0.0,
                false);
        }
        catch (Exception ex)
        {
            warnings.Add($"Simplified blade fallback failed: {ex.Message}");
            return null;
        }
    }

    private static void TryAddRootFillet(ComObject part, double rootFilletMm, List<string> warnings)
    {
        if (rootFilletMm <= 0)
        {
            return;
        }

        try
        {
            part.CallRaw("ClearSelection2", true);
            part.GetObject("Extension").CallRaw("SelectByID2", "Blade_Loft", "BODYFEATURE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            var fillet = part.GetObject("FeatureManager").CallObject("FeatureFillet3", 195, CadMath.MmToMeters(rootFilletMm), 0, 0, null, null, null);
            fillet.Set("Name", "Blade_Root_Fillet");
        }
        catch (Exception ex)
        {
            warnings.Add($"Blade root fillet skipped: {ex.Message}");
        }
    }

    private static ComObject EnsureRotorAxis(ComObject part)
    {
        var phase = "checking for existing Rotor_Z_Axis";
        try
        {
            if (part.GetObject("Extension").Call<bool>("SelectByID2", "Rotor_Z_Axis", "AXIS", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0))
            {
                var existingAxis = part.GetObject("SelectionManager").CallObject("GetSelectedObject6", 1, -1);
                part.CallRaw("ClearSelection2", true);
                return existingAxis;
            }
        }
        catch
        {
            part.CallRaw("ClearSelection2", true);
        }

        try
        {
            var extension = part.GetObject("Extension");
            part.CallRaw("ClearSelection2", true);
            phase = "selecting Front Plane for rotor axis";
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            phase = "selecting Right Plane for rotor axis";
            extension.CallRaw("SelectByID2", "Right Plane", "PLANE", 0.0, 0.0, 0.0, true, 0, ComObject.NullDispatch, 0);
            phase = "inserting rotor reference axis";
            var axisCreated = part.Call<bool>("InsertAxis2", true);
            if (!axisCreated)
            {
                throw new InvalidOperationException("SolidWorks InsertAxis2 returned false.");
            }

            phase = "capturing rotor reference axis";
            var selectionManager = part.GetObject("SelectionManager");
            var axis = selectionManager.CallObject("GetSelectedObject6", 1, -1);
            try
            {
                axis.Set("Name", "Rotor_Z_Axis");
            }
            catch
            {
                // Some SolidWorks versions return a RefAxis object here instead of a named Feature.
            }

            return axis;
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed while {phase}: {ex.Message}", ex);
        }
    }

    private sealed record BladeSection(
        string Name,
        Point3 LeadingPressure,
        Point3 MidPressure,
        Point3 TrailingPressure,
        Point3 TrailingSuction,
        Point3 MidSuction,
        Point3 LeadingSuction);
}
