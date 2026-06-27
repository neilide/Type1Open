using HEERO.SolidWorksDriver.Models;
using System.Runtime.InteropServices;

namespace HEERO.SolidWorksDriver;

public sealed class BladeBuilder
{
    private const double IntegratedRootOverbuildFraction = 0.04;
    private const double IntegratedTipOverbuildFraction = 0.04;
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
    private object? _seedBladeBody;
    private readonly SolidWorksConnector? _connector;

    public BladeBuilder(SolidWorksConnector? connector = null)
    {
        _connector = connector;
    }

    public void BuildBladePart(ComObject part, BuildRequest request, List<string> warnings)
    {
        CreateBlade(part, request, warnings);
        CreateDovetailRoot(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void CreateBlade(ComObject part, BuildRequest request, List<string> warnings)
    {
        CreateBlade(part, request, warnings, angleRadians: 0.0, namePrefix: "Blade", includeRootFoot: true, includeTipOverbuild: false, applyRootFillet: true);
    }

    public void CreateIntegratedBliskSeedBlade(ComObject part, BuildRequest request, List<string> warnings)
    {
        CreateTemporaryBladeHub(part, request, warnings);
        CreateBlade(
            part,
            request,
            warnings,
            angleRadians: 0.0,
            namePrefix: "Blisk_Seed_Blade",
            includeRootFoot: true,
            includeTipOverbuild: true,
            applyRootFillet: false);
        TryAddIntegratedRootFillet(part, request, warnings);
        TryCutTemporaryBladeHub(part, request, warnings);
        TryTrimBladeTipToTrueOuterDiameter(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void CreateBladeBodiesAroundRotor(ComObject part, BuildRequest request, List<string> warnings)
    {
        for (var index = 0; index < request.Rotor.BladeCount; index++)
        {
            var angle = 2.0 * Math.PI * index / request.Rotor.BladeCount;
            var namePrefix = $"Blisk_Blade_{index + 1:000}";
            CreateBlade(part, request, warnings, angle, namePrefix, includeRootFoot: true, includeTipOverbuild: true, applyRootFillet: false);
        }
    }

    private void CreateBlade(
        ComObject part,
        BuildRequest request,
        List<string> warnings,
        double angleRadians,
        string namePrefix,
        bool includeRootFoot,
        bool includeTipOverbuild,
        bool applyRootFillet)
    {
        var sections = new List<BladeSection>();
        var spanStationsBase = includeRootFoot
            ? SpanStations
            : SpanStations.Where(station => station >= 0.0).ToArray();
        var spanStations = includeTipOverbuild
            ? spanStationsBase.Concat(new[] { 1.0 + IntegratedTipOverbuildFraction }).Distinct().OrderBy(station => station).ToArray()
            : spanStationsBase;

        foreach (var station in spanStations)
        {
            sections.Add(CreateSectionSketch(part, request, station, angleRadians, namePrefix));
        }

        var guideNames = CreateGuideSplines(part, sections, namePrefix);
        SelectLoftInputs(part, sections, guideNames, warnings);

        var loft = TryCreateLoft(part, warnings);
        if (loft is null)
        {
            loft = CreateFallbackExtrudedBlade(part, request, warnings);
        }

        if (loft is null)
        {
            throw new InvalidOperationException("SolidWorks could not create the blade feature from the generated section sketches.");
        }

        loft.Set("Name", $"{namePrefix}_Loft");
        _seedBladeFeature = loft;
        _seedBladeBody = TryCaptureSeedBladeBody(part, warnings, namePrefix);
        if (applyRootFillet)
        {
            TryAddRootFillet(part, request.Rotor.Blade.RootFilletMm, warnings, $"{namePrefix}_Loft");
        }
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

    private static void CreateTemporaryBladeHub(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rotor = request.Rotor;
        var hubRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
        var thickness = CadMath.MmToMeters(rotor.DiskThicknessMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");

        try
        {
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, hubRadius);
            TryNameActiveSketch(part, "Blisk_Seed_Temporary_Hub_Profile");
            sketchManager.CallRaw("InsertSketch", true);

            var feature = featureManager.CallObject(
                "FeatureExtrusion2",
                true,
                false,
                false,
                6,
                0,
                thickness,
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
            feature.Set("Name", "Blisk_Seed_Temporary_Hub");
        }
        catch (Exception ex)
        {
            warnings.Add($"Temporary seed-blade hub creation failed; root fillet construction may be unavailable: {ex.Message}");
        }
    }

    private static void TryAddIntegratedRootFillet(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rootFilletMm = request.Rotor.Blade.RootFilletMm;
        if (rootFilletMm <= 0.0)
        {
            warnings.Add("Integrated blisk root fillet skipped because blade.root_fillet_mm is 0; no hidden default fillet is applied during rollout.");
            return;
        }

        var maturity = request.CadConstruction.FeatureMaturity.IntegratedRootFillet;
        var rollout = request.CadConstruction.SeriesRollout;
        if (rollout.SkipExperimentalFeatures &&
            !rollout.AllowExperimentalFeatureOverride &&
            !IsSeriesProvenFeature(maturity))
        {
            warnings.Add($"Integrated blisk root fillet skipped because feature maturity is '{maturity}', and experimental/single-part features are excluded from series rollout.");
            return;
        }

        TryAddRootFillet(part, rootFilletMm, warnings, "Blisk_Seed_Blade_Loft");
    }

    private static bool IsSeriesProvenFeature(string maturity)
    {
        return maturity.Equals("series_proven", StringComparison.OrdinalIgnoreCase) ||
               maturity.Equals("production_ready", StringComparison.OrdinalIgnoreCase);
    }

    private static void TryCutTemporaryBladeHub(ComObject part, BuildRequest request, List<string> warnings)
    {
        try
        {
            var rotor = request.Rotor;
            var cutRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
            CreateCircularCutFromFrontPlane(part, cutRadius, "Blisk_Seed_Remove_Temporary_Hub_Profile", "Blisk_Seed_Remove_Temporary_Hub_Cut");
            warnings.Add($"Integrated blisk seed blade root was cut back to the true hub OD after temporary-hub fillet construction. Hub OD radius={rotor.HubRadiusMm:0.###} mm.");
        }
        catch (Exception ex)
        {
            warnings.Add($"Temporary hub removal cut failed; seed blade may still contain construction hub material: {ex.Message}");
        }
    }

    private static void TryTrimBladeTipToTrueOuterDiameter(ComObject part, BuildRequest request, List<string> warnings)
    {
        try
        {
            var rotor = request.Rotor;
            var blade = rotor.Blade;
            var targetRadiusMm = rotor.TipRadiusMm;
            var bladeHeightMm = rotor.TipRadiusMm - rotor.HubRadiusMm;
            var outerCutRadiusMm = targetRadiusMm
                + Math.Max(bladeHeightMm * (IntegratedTipOverbuildFraction + 0.10), Math.Max(blade.RootChordMm, blade.TipChordMm));
            CreateAnnularCutFromFrontPlane(
                part,
                CadMath.MmToMeters(targetRadiusMm),
                CadMath.MmToMeters(outerCutRadiusMm),
                "Blisk_Seed_True_OD_Trim_Profile",
                "Blisk_Seed_True_OD_Trim_Cut");
            warnings.Add($"Integrated blisk seed blade tip was overbuilt and circular-cut to true major rotor OD radius={targetRadiusMm:0.###} mm.");
        }
        catch (Exception ex)
        {
            warnings.Add($"True-OD blade tip trim cut failed; seed blade tip may still behave like a flat loft tip: {ex.Message}");
        }
    }

    private static void CreateCircularCutFromFrontPlane(ComObject part, double radiusMeters, string sketchName, string featureName)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, radiusMeters);
        TryNameActiveSketch(part, sketchName);
        sketchManager.CallRaw("InsertSketch", true);
        var cut = CreateThroughAllCut(part);
        cut.Set("Name", featureName);
    }

    private static void CreateAnnularCutFromFrontPlane(ComObject part, double innerRadiusMeters, double outerRadiusMeters, string sketchName, string featureName)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, innerRadiusMeters);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, outerRadiusMeters);
        TryNameActiveSketch(part, sketchName);
        sketchManager.CallRaw("InsertSketch", true);
        var cut = CreateThroughAllCut(part);
        cut.Set("Name", featureName);
    }

    private static ComObject CreateThroughAllCut(ComObject part)
    {
        var featureManager = part.GetObject("FeatureManager");
        var failures = new List<string>();

        foreach (var endCondition in new[] { 6, 0 })
        {
            foreach (var owner in new[] { featureManager, part })
            {
                try
                {
                    return owner.CallObject(
                        "FeatureCut3",
                        true,
                        false,
                        false,
                        endCondition,
                        0,
                        1.0,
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
                    failures.Add(ex.Message);
                }
            }
        }

        throw new InvalidOperationException(string.Join("; ", failures.Distinct()));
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
            phase = "rebuilding and recapturing seed blade body before pattern";
            part.CallRaw("ForceRebuild3", false);
            _seedBladeBody = TryCaptureSeedBladeBody(part, warnings, "pre-pattern seed blade");
            phase = "ensuring rotor axis";
            var rotorAxis = EnsureRotorAxis(part);
            var extension = part.GetObject("Extension");
            var selectionManager = part.GetObject("SelectionManager");
            var featureManager = part.GetObject("FeatureManager");
            if (_seedBladeBody is null && _seedBladeFeature is null)
            {
                warnings.Add("Blade circular pattern skipped because no seed blade body or feature was created.");
                return;
            }

            phase = _seedBladeBody is not null
                ? "selecting circular pattern seed body"
                : "selecting circular pattern seed feature fallback";
            part.CallRaw("ClearSelection2", true);
            var seedObject = _seedBladeBody ?? _seedBladeFeature!.Raw;
            MultiSelectWithMark(
                extension,
                selectionManager,
                new[] { seedObject },
                append: false,
                mark: 4,
                expectedLabel: _seedBladeBody is not null ? "circular pattern seed body" : "circular pattern seed feature fallback");
            phase = "selecting circular pattern axis";
            MultiSelectWithMark(
                extension,
                selectionManager,
                new[] { rotorAxis.Raw },
                append: true,
                mark: 1,
                expectedLabel: "circular pattern axis");

            phase = "creating circular pattern feature";
            var pattern = _seedBladeBody is not null
                ? TryCreateCircularBodyPatternFromSelections(part, featureManager, rotorAxis.Raw, _seedBladeBody, bladeCount, warnings)
                    ?? TryCreateCircularBodyPatternWithFeatureManager(part, featureManager, rotorAxis.Raw, _seedBladeBody, bladeCount, warnings)
                    ?? TryCreateCircularBodyPatternWithFeatureData(featureManager, rotorAxis.Raw, _seedBladeBody, bladeCount, warnings)
                    ?? TryCreateCopiedBodyPattern(part, _seedBladeBody, bladeCount, warnings)
                : null;
            pattern ??= TryCreateCircularPattern(featureManager, bladeCount);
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

    private ComObject? TryCreateCopiedBodyPattern(ComObject part, object seedBladeBody, int bladeCount, List<string> warnings)
    {
        if (_connector is null)
        {
            warnings.Add("Copied body blade pattern fallback skipped because no SolidWorks connector was available for MathTransform creation.");
            return null;
        }

        var createdCount = 1;
        ComObject? lastFeature = null;
        try
        {
            for (var index = 1; index < bladeCount; index++)
            {
                var angle = 2.0 * Math.PI * index / bladeCount;
                var copiedBody = ComObject.Wrap(
                    seedBladeBody.GetType().InvokeMember(
                        "Copy",
                        System.Reflection.BindingFlags.InvokeMethod,
                        null,
                        seedBladeBody,
                        Array.Empty<object>()),
                    "Body2.Copy");
                var transform = _connector.CreateTransform(BuildRotationZTransform(angle));
                var transformed = copiedBody.Call<bool>("ApplyTransform", transform.Raw);
                if (!transformed)
                {
                    warnings.Add($"Copied body blade pattern fallback stopped at instance {index + 1}: Body2.ApplyTransform returned false.");
                    break;
                }

                lastFeature = part.CallObject("CreateFeatureFromBody3", copiedBody.Raw, false, 0);
                try
                {
                    lastFeature.Set("Name", $"Blade_Body_Copy_{index + 1:000}");
                }
                catch
                {
                    // Feature naming is helpful but not required for geometry creation.
                }

                createdCount++;
            }

            part.CallRaw("ForceRebuild3", false);
            warnings.Add($"Copied body blade pattern fallback created {createdCount} blade bodies including the seed body.");
            return lastFeature;
        }
        catch (Exception ex)
        {
            warnings.Add($"Copied body blade pattern fallback failed after creating {createdCount} blade bodies including the seed body: {ex.Message}");
            return null;
        }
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

    private static ComObject? TryCreateCircularBodyPatternFromSelections(
        ComObject part,
        ComObject featureManager,
        object rotorAxis,
        object seedBladeBody,
        int bladeCount,
        List<string> warnings)
    {
        var selectionAttempts = new (string Label, int BodyMark, int AxisMark)[]
        {
            ("body mark 4, axis mark 1", 4, 1),
            ("body mark 1, axis mark 2", 1, 2)
        };

        foreach (var attempt in selectionAttempts)
        {
            var pattern = TryCreateCircularBodyPatternFromSelection(
                part,
                featureManager,
                rotorAxis,
                seedBladeBody,
                bladeCount,
                attempt.Label,
                attempt.BodyMark,
                attempt.AxisMark,
                warnings);
            if (pattern is not null)
            {
                return pattern;
            }
        }

        return null;
    }

    private static ComObject? TryCreateCircularBodyPatternFromSelection(
        ComObject part,
        ComObject featureManager,
        object rotorAxis,
        object seedBladeBody,
        int bladeCount,
        string attemptLabel,
        int bodyMark,
        int axisMark,
        List<string> warnings)
    {
        const int swFmCirPattern = 5;
        const int manualBodyPatternElement = 0;
        var fullCircleRadians = 2.0 * Math.PI;
        try
        {
            part.CallRaw("ClearSelection2", true);
            var bodySelected = InvokeSelection(seedBladeBody, "Select", false, bodyMark);
            var axisSelected = InvokeSelection(rotorAxis, "Select2", true, axisMark);
            warnings.Add($"Circular body pattern selection attempt ({attemptLabel}): body selected={bodySelected}, axis selected={axisSelected}.");
            if (!bodySelected || !axisSelected)
            {
                return null;
            }

            var definition = featureManager.CallObject("CreateDefinition", swFmCirPattern);
            definition.Set("BodyPattern", true);
            definition.Set("PatternElement", manualBodyPatternElement);
            definition.Set("EqualSpacing", true);
            definition.Set("Spacing", fullCircleRadians);
            definition.Set("TotalInstances", bladeCount);
            TryAccessCircularPatternSelections(part, definition, attemptLabel, warnings);
            TryAddCircularBodyPatternDefinitionDiagnostics(definition, $"selection {attemptLabel}", warnings);
            return featureManager.CallObject("CreateFeature", definition.Raw);
        }
        catch (Exception ex)
        {
            warnings.Add($"Circular body pattern via selected body/axis failed using {attemptLabel}: {ex.Message}");
            return null;
        }
        finally
        {
            try
            {
                part.CallRaw("ClearSelection2", true);
            }
            catch
            {
                // Best-effort cleanup; failure here should not hide the pattern error.
            }
        }
    }

    private static void TryAccessCircularPatternSelections(ComObject part, ComObject definition, string attemptLabel, List<string> warnings)
    {
        try
        {
            var accessed = definition.Call<bool>("AccessSelections", part.Raw, ComObject.NullDispatch);
            warnings.Add($"Circular body pattern AccessSelections ({attemptLabel}): {accessed}.");
        }
        catch (Exception ex)
        {
            warnings.Add($"Circular body pattern AccessSelections failed ({attemptLabel}): {ex.Message}");
        }
    }

    private static bool InvokeSelection(object target, string methodName, params object[] args)
    {
        var result = target.GetType().InvokeMember(
            methodName,
            System.Reflection.BindingFlags.InvokeMethod,
            null,
            target,
            args);
        return result is bool selected && selected;
    }

    private static ComObject? TryCreateCircularBodyPatternWithFeatureManager(
        ComObject part,
        ComObject featureManager,
        object rotorAxis,
        object seedBladeBody,
        int bladeCount,
        List<string> warnings)
    {
        var attempts = new (string Label, int BodyMark, int AxisMark, string AxisName, bool EqualSpacing)[]
        {
            ("manual line name, body mark 4, axis mark 1", 4, 1, "Line1@Sketch1", true),
            ("manual line name, body mark 0, axis mark 0", 0, 0, "Line1@Sketch1", true),
            ("manual sketch name, body mark 4, axis mark 1", 4, 1, "Sketch1", true),
            ("manual sketch name, body mark 0, axis mark 0", 0, 0, "Sketch1", true),
            ("null axis name, body mark 4, axis mark 1", 4, 1, "NULL", true),
            ("null axis name, body mark 0, axis mark 0", 0, 0, "NULL", true)
        };

        foreach (var attempt in attempts)
        {
            var pattern = TryCreateCircularBodyPatternWithFeatureManager(
                part,
                featureManager,
                rotorAxis,
                seedBladeBody,
                bladeCount,
                attempt.Label,
                attempt.BodyMark,
                attempt.AxisMark,
                attempt.AxisName,
                attempt.EqualSpacing,
                warnings);
            if (pattern is not null)
            {
                return pattern;
            }
        }

        return null;
    }

    private static ComObject? TryCreateCircularBodyPatternWithFeatureManager(
        ComObject part,
        ComObject featureManager,
        object rotorAxis,
        object seedBladeBody,
        int bladeCount,
        string attemptLabel,
        int bodyMark,
        int axisMark,
        string axisName,
        bool equalSpacing,
        List<string> warnings)
    {
        var fullCircleRadians = 2.0 * Math.PI;
        try
        {
            part.CallRaw("ClearSelection2", true);
            var bodySelected = InvokeSelection(seedBladeBody, "Select", false, bodyMark);
            var axisSelected = InvokeSelection(rotorAxis, "Select2", true, axisMark);
            warnings.Add($"FeatureManager circular body pattern attempt ({attemptLabel}): body selected={bodySelected}, axis selected={axisSelected}.");
            if (!bodySelected || !axisSelected)
            {
                return null;
            }

            var result = featureManager.CallRaw(
                "FeatureCircularPattern5",
                bladeCount,
                fullCircleRadians,
                false,
                axisName,
                false,
                equalSpacing,
                false,
                false,
                false,
                false,
                0,
                0.0,
                "NULL",
                false);

            if (result is null)
            {
                warnings.Add($"FeatureManager circular body pattern attempt ({attemptLabel}) returned null.");
                return null;
            }

            if (result is bool boolResult)
            {
                warnings.Add($"FeatureManager circular body pattern attempt ({attemptLabel}) returned bool={boolResult}.");
                return null;
            }

            return ComObject.Wrap(result, "FeatureCircularPattern5");
        }
        catch (Exception ex)
        {
            warnings.Add($"FeatureManager circular body pattern attempt ({attemptLabel}) failed: {ex.Message}");
            return null;
        }
        finally
        {
            try
            {
                part.CallRaw("ClearSelection2", true);
            }
            catch
            {
                // Best-effort cleanup; failure here should not hide the pattern error.
            }
        }
    }

    private static ComObject? TryCreateCircularBodyPatternWithFeatureData(
        ComObject featureManager,
        object rotorAxis,
        object seedBladeBody,
        int bladeCount,
        List<string> warnings)
    {
        const int swFmCirPattern = 5;
        const int manualBodyPatternElement = 0;
        var fullCircleRadians = 2.0 * Math.PI;
        var bodyArrayAttempts = new (string Label, object BodyArray, bool UseReferenceSetter)[]
        {
            ("variant object array", new[] { seedBladeBody }, false),
            ("dispatch-wrapper array", new[] { new DispatchWrapper(seedBladeBody) }, false),
            ("variant object array via property-put-ref", new[] { seedBladeBody }, true)
        };

        foreach (var bodyArrayAttempt in bodyArrayAttempts)
        {
            var pattern = TryCreateCircularBodyPatternWithFeatureData(
                featureManager,
                swFmCirPattern,
                manualBodyPatternElement,
                fullCircleRadians,
                rotorAxis,
                bodyArrayAttempt.BodyArray,
                bladeCount,
                bodyArrayAttempt.Label,
                bodyArrayAttempt.UseReferenceSetter,
                warnings);
            if (pattern is not null)
            {
                return pattern;
            }
        }

        return null;
    }

    private static ComObject? TryCreateCircularBodyPatternWithFeatureData(
        ComObject featureManager,
        int swFmCirPattern,
        int manualBodyPatternElement,
        double fullCircleRadians,
        object rotorAxis,
        object bodyArray,
        int bladeCount,
        string attemptLabel,
        bool useReferenceSetterForBodyArray,
        List<string> warnings)
    {
        try
        {
            var definition = featureManager.CallObject("CreateDefinition", swFmCirPattern);
            definition.Set("BodyPattern", true);
            definition.Set("PatternElement", manualBodyPatternElement);
            definition.Set("EqualSpacing", true);
            definition.Set("Spacing", fullCircleRadians);
            definition.Set("TotalInstances", bladeCount);
            definition.SetReference("Axis", rotorAxis);
            if (useReferenceSetterForBodyArray)
            {
                definition.SetReference("PatternBodyArray", bodyArray);
            }
            else
            {
                definition.Set("PatternBodyArray", bodyArray);
            }
            TryAddCircularBodyPatternDefinitionDiagnostics(definition, attemptLabel, warnings);
            return featureManager.CallObject("CreateFeature", definition.Raw);
        }
        catch (Exception ex)
        {
            warnings.Add($"Circular body pattern via feature-data API failed using {attemptLabel}: {ex.Message}");
            return null;
        }
    }

    private static void TryAddCircularBodyPatternDefinitionDiagnostics(ComObject definition, string attemptLabel, List<string> warnings)
    {
        try
        {
            var bodyCount = definition.Call<int>("GetPatternBodyCount");
            var axisType = definition.Call<int>("GetAxisType");
            warnings.Add($"Circular body pattern definition diagnostics ({attemptLabel}): pattern body count={bodyCount}, axis type={axisType}.");
        }
        catch (Exception ex)
        {
            warnings.Add($"Circular body pattern definition diagnostics failed ({attemptLabel}): {ex.Message}");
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

    private static BladeSection CreateSectionSketch(
        ComObject part,
        BuildRequest request,
        double spanFraction,
        double angleRadians,
        string namePrefix)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;
        var sectionSuffix = spanFraction switch
        {
            < 0.0 => "Section_Root_Foot",
            0.0 => "Section_Root",
            0.25 => "Section_25",
            0.5 => "Section_50",
            0.75 => "Section_75",
            1.0 => "Section_Tip",
            _ => $"Section_{spanFraction:0.00}"
        };
        var sectionName = $"{namePrefix}_{sectionSuffix}";
        var planeName = $"{sectionName}_Plane";

        var airfoilSpan = Math.Clamp(spanFraction, 0.0, 1.0);
        var radiusMm = CalculateSectionRadiusMm(rotor.HubRadiusMm, rotor.TipRadiusMm, blade.TipClearanceMm, spanFraction);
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
        var leadingPressure = RotateAroundZ(leadingCenter + thicknessVector * (edgeThickness / 2.0), angleRadians);
        var midPressure = RotateAroundZ(center + thicknessVector * (thickness / 2.0), angleRadians);
        var trailingPressure = RotateAroundZ(trailingCenter + thicknessVector * (edgeThickness / 2.0), angleRadians);
        var trailingSuction = RotateAroundZ(trailingCenter - thicknessVector * (edgeThickness / 2.0), angleRadians);
        var midSuction = RotateAroundZ(center - thicknessVector * (thickness / 2.0), angleRadians);
        var leadingSuction = RotateAroundZ(leadingCenter - thicknessVector * (edgeThickness / 2.0), angleRadians);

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

    private static double CalculateSectionRadiusMm(double hubRadiusMm, double tipRadiusMm, double tipClearanceMm, double spanFraction)
    {
        var coldTipRadiusMm = tipRadiusMm - tipClearanceMm;
        if (spanFraction < 0.0)
        {
            return hubRadiusMm + ((tipRadiusMm - hubRadiusMm) * spanFraction);
        }

        if (spanFraction > 1.0)
        {
            return tipRadiusMm + ((tipRadiusMm - hubRadiusMm) * (spanFraction - 1.0));
        }

        return CadMath.Lerp(hubRadiusMm, coldTipRadiusMm, spanFraction);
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

    private static string[] CreateGuideSplines(ComObject part, IReadOnlyList<BladeSection> sections, string namePrefix)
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

    private static void SelectLoftInputs(
        ComObject part,
        IReadOnlyList<BladeSection> sections,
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

    private static Point3 RotateAroundZ(Point3 point, double angleRadians)
    {
        if (Math.Abs(angleRadians) < 1e-12)
        {
            return point;
        }

        var cos = Math.Cos(angleRadians);
        var sin = Math.Sin(angleRadians);
        return new Point3(
            (point.X * cos) - (point.Y * sin),
            (point.X * sin) + (point.Y * cos),
            point.Z);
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

    private static object? TryCaptureSeedBladeBody(ComObject part, List<string> warnings, string namePrefix)
    {
        try
        {
            var bodies = part.CallRaw("GetBodies2", 0, false);
            if (bodies is Array bodyArray && bodyArray.Length > 0)
            {
                return bodyArray.GetValue(bodyArray.Length - 1);
            }

            warnings.Add($"Seed blade body capture for {namePrefix} returned no solid bodies; circular pattern may fall back to feature selection.");
            return null;
        }
        catch (Exception ex)
        {
            warnings.Add($"Seed blade body capture for {namePrefix} failed: {ex.Message}");
            return null;
        }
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

    private static void TryAddRootFillet(ComObject part, double rootFilletMm, List<string> warnings, string bladeFeatureName = "Blade_Loft")
    {
        if (rootFilletMm <= 0)
        {
            return;
        }

        try
        {
            part.CallRaw("ClearSelection2", true);
            part.GetObject("Extension").CallRaw("SelectByID2", bladeFeatureName, "BODYFEATURE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            var fillet = part.GetObject("FeatureManager").CallObject("FeatureFillet3", 195, CadMath.MmToMeters(rootFilletMm), 0, 0, null, null, null);
            fillet.Set("Name", $"{bladeFeatureName}_Root_Fillet");
        }
        catch (Exception ex)
        {
            warnings.Add($"Blade root fillet skipped: {ex.Message}");
        }
    }

    private static ComObject EnsureRotorAxis(ComObject part)
    {
        var phase = "checking for existing Sketch1 pattern-axis line";
        try
        {
            if (part.GetObject("Extension").Call<bool>(
                    "SelectByID2",
                    "Line1@Sketch1",
                    "EXTSKETCHSEGMENT",
                    0.0,
                    0.0,
                    0.0,
                    false,
                    0,
                    ComObject.NullDispatch,
                    0))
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
            var selectionManager = part.GetObject("SelectionManager");
            var sketchManager = part.GetObject("SketchManager");
            part.CallRaw("ClearSelection2", true);
            phase = "creating front-plane solid line for manual body pattern axis";
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            var rotorAxisLineLength = 0.123264216431664;
            sketchManager.CallObject(
                "CreateLine",
                0.0,
                0.0,
                0.0,
                0.0,
                rotorAxisLineLength,
                0.0);
            TryNameActiveSketch(part, "Sketch1");
            sketchManager.CallRaw("InsertSketch", true);
            part.CallRaw("ClearSelection2", true);
            phase = "selecting manual body pattern axis line after sketch close";
            return ComObject.Wrap(
                CaptureSelectedObject(part, extension, selectionManager, "Line1@Sketch1", "EXTSKETCHSEGMENT"),
                "Line1@Sketch1");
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
