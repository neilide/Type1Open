using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class RotorBuilder
{
    private const double PrinterBuildPlateCutDepthMm = 8.0;
    private const double PrinterBuildPlateCutRadiusMarginMm = 9.530052255564;
    private const double PrinterScaleFactor = 0.1;
    private readonly BladeBuilder _bladeBuilder;
    private readonly SolidWorksConnector? _connector;

    public RotorBuilder(SolidWorksConnector? connector = null)
    {
        _connector = connector;
        _bladeBuilder = new BladeBuilder(connector);
    }

    public void Build(ComObject part, BuildRequest request, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        if (request.CadConstruction.Mode == "integrated_blisk")
        {
            _bladeBuilder.CreateIntegratedBliskSeedBlade(part, request, warnings);
            _bladeBuilder.PatternBlade(part, request.Rotor.BladeCount, warnings);
            CreateHubDiskWithBore(part, request, warnings);
        }
        else
        {
            CreateHubDiskWithBore(part, request, warnings);
            _bladeBuilder.CreateBlade(part, request, warnings);
            _bladeBuilder.PatternBlade(part, request.Rotor.BladeCount, warnings);
        }
        part.CallRaw("ForceRebuild3", false);
    }

    public void BuildRotorPart(ComObject part, BuildRequest request, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateSocketedHubDiskWithBore(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void BuildIntegratedBliskHubPart(ComObject part, BuildRequest request, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateHubDiskWithBore(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void ApplyPrinterPreparation(ComObject part, BuildRequest request, List<string> warnings)
    {
        CreatePrinterBuildPlateCut(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public ComObject CreatePrinterPrepPart(ComObject aeroPart, BuildRequest request, List<string> warnings)
    {
        if (_connector is null)
        {
            throw new InvalidOperationException("Cannot create printer-prep part because no SolidWorks connector is available for part creation.");
        }

        var prepPart = _connector.CreatePart();
        TrySetDisplayUnits(prepPart, warnings);
        var copiedCount = CopyBodiesToPart(aeroPart, prepPart, transform: null, "Printer_Prep_Full_Scale_Body");
        prepPart.CallRaw("ForceRebuild3", false);
        warnings.Add($"3D printer prep copied {copiedCount} full-scale aero solid body/bodies into a separate printer-prep document before cutting.");
        ApplyPrinterPreparation(prepPart, request, warnings);
        return prepPart;
    }

    public ComObject CreateScaledPrinterPart(ComObject preparedPart, List<string> warnings)
    {
        if (_connector is null)
        {
            throw new InvalidOperationException("Cannot create 1/10 printer part because no SolidWorks connector is available for part creation and MathTransform creation.");
        }

        var printerPart = _connector.CreatePart();
        TrySetDisplayUnits(printerPart, warnings);
        var transform = _connector.CreateTransform(BuildUniformScaleTransform(PrinterScaleFactor));
        var copiedCount = CopyBodiesToPart(preparedPart, printerPart, transform, "Printer_One_Tenth_Body");
        printerPart.CallRaw("ForceRebuild3", false);
        warnings.Add($"3D printer prep created a separate 1/10 scale printer part from {copiedCount} prepared solid body/bodies.");
        AddScaleVerificationWarning(printerPart, warnings);
        return printerPart;
    }

    private static int CopyBodiesToPart(ComObject sourcePart, ComObject targetPart, ComObject? transform, string featureNamePrefix)
    {
        var bodies = sourcePart.CallRaw("GetBodies2", 0, false);
        if (bodies is not Array bodyArray || bodyArray.Length == 0)
        {
            throw new InvalidOperationException($"Cannot copy bodies into {featureNamePrefix} because the source part returned no solid bodies.");
        }

        var copiedCount = 0;
        foreach (var body in bodyArray)
        {
            if (body is null)
            {
                continue;
            }

            var copiedBody = ComObject.Wrap(
                body.GetType().InvokeMember(
                    "Copy",
                    System.Reflection.BindingFlags.InvokeMethod,
                    null,
                    body,
                    Array.Empty<object>()),
                "Body2.Copy");
            if (transform is not null)
            {
                var transformed = copiedBody.Call<bool>("ApplyTransform", transform.Raw);
                if (!transformed)
                {
                    throw new InvalidOperationException("Body2.ApplyTransform returned false while copying transformed printer-prep body geometry.");
                }
            }

            var feature = targetPart.CallObject("CreateFeatureFromBody3", copiedBody.Raw, false, 0);
            try
            {
                feature.Set("Name", $"{featureNamePrefix}_{copiedCount + 1:000}");
            }
            catch
            {
                // Feature naming is only for tree readability.
            }

            copiedCount++;
        }

        if (copiedCount == 0)
        {
            throw new InvalidOperationException($"Cannot copy bodies into {featureNamePrefix} because all source body entries were null.");
        }

        return copiedCount;
    }

    private static void TrySetDisplayUnits(ComObject part, List<string> warnings)
    {
        try
        {
            // SolidWorks stores API lengths in meters; this only changes document display units.
            part.CallRaw("SetUnits", 0, 1, 0, 0, false);
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not set SolidWorks display units to millimeters automatically: {ex.Message}");
        }
    }

    private static void CreateHubDiskWithBore(ComObject part, BuildRequest request, List<string>? warnings = null)
    {
        var rotor = request.Rotor;
        var hubRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
        var boreRadius = CadMath.MmToMeters(rotor.ShaftBoreRadiusMm);
        var thickness = CadMath.MmToMeters(rotor.DiskThicknessMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0, 0, 0, hubRadius);
        sketchManager.CallRaw("CreateCircleByRadius", 0, 0, 0, boreRadius);
        sketchManager.CallRaw("InsertSketch", true);

        var feature = TryCreateHubDiskExtrusion(featureManager, thickness, merge: true)
            ?? TryCreateHubDiskExtrusion(featureManager, thickness, merge: false);
        if (feature is null)
        {
            throw new InvalidOperationException("SolidWorks could not create the rotor hub disk extrusion with merge enabled or disabled.");
        }

        if (warnings is not null && request.CadConstruction.Mode == "integrated_blisk")
        {
            try
            {
                var bodies = part.CallRaw("GetBodies2", 0, false);
                if (bodies is Array bodyArray && bodyArray.Length > 1)
                {
                    warnings.Add($"Integrated blisk hub disk was created as part of a multi-body row ({bodyArray.Length} bodies) because SolidWorks did not merge all copied blade bodies into one solid.");
                }
            }
            catch
            {
                // Body count is only a diagnostic.
            }
        }

        feature.Set("Name", "Rotor_Hub_Revolve");
    }

    private static ComObject? TryCreateHubDiskExtrusion(ComObject featureManager, double thickness, bool merge)
    {
        try
        {
            return featureManager.CallObject(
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
                merge,
                true,
                true,
                0,
                0.0,
                false);
        }
        catch
        {
            return null;
        }
    }

    private static void CreatePrinterBuildPlateCut(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rotor = request.Rotor;
        var cutRadius = CadMath.MmToMeters(rotor.TipRadiusMm + PrinterBuildPlateCutRadiusMarginMm);
        var cutDepth = CadMath.MmToMeters(PrinterBuildPlateCutDepthMm);
        var cutPlaneOffset = CadMath.MmToMeters(rotor.DiskThicknessMm / 2.0);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        const string cutPlaneName = "Printer_Build_Plate_Flat_Offset_Plane";

        try
        {
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            var cutPlane = featureManager.CallObject("InsertRefPlane", 8, cutPlaneOffset, 0, 0, 0, 0);
            cutPlane.Set("Name", cutPlaneName);

            part.CallRaw("ClearSelection2", true);
            cutPlane.CallRaw("Select2", false, 0);
            sketchManager.CallRaw("InsertSketch", true);
            sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, cutRadius);
            TryNameActiveSketch(part, "Printer_Build_Plate_Flat_Profile");
            sketchManager.CallRaw("InsertSketch", true);
            var cut = CreatePrinterBlindCut(part, cutDepth, reverseDirection: true);
            cut.Set("Name", "Printer_Build_Plate_Flat_Cut_8mm");
            warnings.Add($"3D printer prep added an 8 mm build-plate flat cut at radius {rotor.TipRadiusMm + PrinterBuildPlateCutRadiusMarginMm:0.###} mm from a plane offset {rotor.DiskThicknessMm / 2.0:0.###} mm from Front Plane before scaling.");
            AddPreparedPartBoxWarning(part, warnings);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"3D printer build-plate flat cut failed: {ex.Message}", ex);
        }
    }

    private static ComObject CreatePrinterBlindCut(ComObject part, double cutDepth, bool reverseDirection)
    {
        var featureManager = part.GetObject("FeatureManager");
        var failures = new List<string>();

        foreach (var direction in new[] { reverseDirection, !reverseDirection })
        {
            foreach (var owner in new[] { featureManager, part })
            {
                try
                {
                    return owner.CallObject(
                        "FeatureCut3",
                        true,
                        false,
                        direction,
                        0,
                        0,
                        cutDepth,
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

    private static void AddPreparedPartBoxWarning(ComObject part, List<string> warnings)
    {
        try
        {
            var bodyBox = CalculateUnionBodyBox(part);
            if (bodyBox is null)
            {
                warnings.Add("3D printer prep body-box verification skipped because no solid bodies were returned.");
                return;
            }

            var (minX, minY, minZ, maxX, maxY, maxZ) = bodyBox.Value;
            warnings.Add(
                "3D printer prep body-box after build-plate cut is " +
                $"{(maxX - minX) * 1000.0:0.###} x {(maxY - minY) * 1000.0:0.###} x {(maxZ - minZ) * 1000.0:0.###} mm " +
                $"with Z range {minZ * 1000.0:0.###} to {maxZ * 1000.0:0.###} mm.");
        }
        catch (Exception ex)
        {
            warnings.Add($"3D printer prep body-box verification failed: {ex.Message}");
        }
    }

    private static double[] BuildUniformScaleTransform(double scale)
    {
        return new[]
        {
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 0.0,
            scale,
            0.0, 0.0, 0.0
        };
    }

    private static void AddScaleVerificationWarning(ComObject part, List<string> warnings)
    {
        try
        {
            var bodyBox = CalculateUnionBodyBox(part);
            if (bodyBox is null)
            {
                warnings.Add("3D printer scale verification skipped because no solid bodies were returned.");
                return;
            }

            var (minX, minY, minZ, maxX, maxY, maxZ) = bodyBox.Value;
            var maxSpanMeters = Math.Max(maxX - minX, Math.Max(maxY - minY, maxZ - minZ));
            warnings.Add($"3D printer scale verification maximum body-box span is {maxSpanMeters * 1000.0:0.###} mm.");
        }
        catch (Exception ex)
        {
            warnings.Add($"3D printer scale verification failed: {ex.Message}");
        }
    }

    private static (double MinX, double MinY, double MinZ, double MaxX, double MaxY, double MaxZ)? CalculateUnionBodyBox(ComObject part)
    {
        var bodies = part.CallRaw("GetBodies2", 0, false);
        if (bodies is not Array bodyArray || bodyArray.Length == 0)
        {
            return null;
        }

        var minX = double.PositiveInfinity;
        var minY = double.PositiveInfinity;
        var minZ = double.PositiveInfinity;
        var maxX = double.NegativeInfinity;
        var maxY = double.NegativeInfinity;
        var maxZ = double.NegativeInfinity;
        var foundBox = false;
        foreach (var body in bodyArray)
        {
            var box = body?.GetType().InvokeMember(
                "GetBodyBox",
                System.Reflection.BindingFlags.InvokeMethod,
                null,
                body,
                Array.Empty<object>());
            if (box is not Array boxArray || boxArray.Length < 6)
            {
                continue;
            }

            minX = Math.Min(minX, Convert.ToDouble(boxArray.GetValue(0)));
            minY = Math.Min(minY, Convert.ToDouble(boxArray.GetValue(1)));
            minZ = Math.Min(minZ, Convert.ToDouble(boxArray.GetValue(2)));
            maxX = Math.Max(maxX, Convert.ToDouble(boxArray.GetValue(3)));
            maxY = Math.Max(maxY, Convert.ToDouble(boxArray.GetValue(4)));
            maxZ = Math.Max(maxZ, Convert.ToDouble(boxArray.GetValue(5)));
            foundBox = true;
        }

        return foundBox ? (minX, minY, minZ, maxX, maxY, maxZ) : null;
    }

    private static void CreateSocketedHubDiskWithBore(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rotor = request.Rotor;
        var attachment = request.BladeAttachment;
        var hubRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
        var boreRadius = CadMath.MmToMeters(rotor.ShaftBoreRadiusMm);
        var thickness = CadMath.MmToMeters(rotor.DiskThicknessMm);
        var depth = CadMath.MmToMeters(attachment.DovetailDepthMm);
        var clearance = CadMath.MmToMeters(attachment.SocketClearanceMm);
        var outerHalfWidth = CadMath.MmToMeters(attachment.DovetailBaseWidthMm + attachment.SocketClearanceMm) / 2.0;
        var waistHalfWidth = CadMath.MmToMeters(attachment.DovetailNeckWidthMm + attachment.SocketClearanceMm) / 2.0;
        var innerHalfWidth = outerHalfWidth;
        var waistRadius = hubRadius - (depth * 0.5);
        var innerRadius = hubRadius - depth - clearance;
        var slotHalfAngle = Math.Asin(Math.Min(outerHalfWidth / hubRadius, 0.95));
        var availableHalfPitch = Math.PI / rotor.BladeCount;

        if (slotHalfAngle > availableHalfPitch * 0.85)
        {
            warnings.Add("Dovetail socket width is close to blade pitch at the hub; socket lands may be thin for printing.");
        }

        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var outline = BuildSocketedHubOutline(
            rotor.BladeCount,
            hubRadius,
            outerHalfWidth,
            waistHalfWidth,
            innerHalfWidth,
            waistRadius,
            innerRadius,
            slotHalfAngle);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        DrawClosedPolyline(sketchManager, outline);
        sketchManager.CallRaw("CreateCircleByRadius", 0, 0, 0, boreRadius);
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

        feature.Set("Name", "Rotor_Hub_With_Bowtie_Sockets");
    }

    private static IReadOnlyList<Point3> BuildSocketedHubOutline(
        int bladeCount,
        double hubRadius,
        double outerHalfWidth,
        double waistHalfWidth,
        double innerHalfWidth,
        double waistRadius,
        double innerRadius,
        double slotHalfAngle)
    {
        var outline = new List<Point3>();
        var previousSlotEnd = 0.0;

        for (var index = 0; index < bladeCount; index++)
        {
            var centerAngle = 2.0 * Math.PI * index / bladeCount;
            var slotStart = centerAngle - slotHalfAngle;
            var slotEnd = centerAngle + slotHalfAngle;

            if (index > 0)
            {
                AddOuterArc(outline, previousSlotEnd, slotStart, hubRadius);
            }

            AddSocketNotch(
                outline,
                centerAngle,
                hubRadius,
                outerHalfWidth,
                waistHalfWidth,
                innerHalfWidth,
                waistRadius,
                innerRadius);
            previousSlotEnd = slotEnd;
        }

        AddOuterArc(outline, previousSlotEnd, 2.0 * Math.PI - slotHalfAngle, hubRadius);
        return outline;
    }

    private static void AddSocketNotch(
        List<Point3> outline,
        double centerAngle,
        double hubRadius,
        double outerHalfWidth,
        double waistHalfWidth,
        double innerHalfWidth,
        double waistRadius,
        double innerRadius)
    {
        var outerRadialDistance = Math.Sqrt(Math.Max(0.0, (hubRadius * hubRadius) - (outerHalfWidth * outerHalfWidth)));

        outline.Add(FromSlotLocal(centerAngle, outerRadialDistance, -outerHalfWidth));
        outline.Add(FromSlotLocal(centerAngle, waistRadius, -waistHalfWidth));
        outline.Add(FromSlotLocal(centerAngle, innerRadius, -innerHalfWidth));
        outline.Add(FromSlotLocal(centerAngle, innerRadius, innerHalfWidth));
        outline.Add(FromSlotLocal(centerAngle, waistRadius, waistHalfWidth));
        outline.Add(FromSlotLocal(centerAngle, outerRadialDistance, outerHalfWidth));
    }

    private static void AddOuterArc(List<Point3> outline, double startAngle, double endAngle, double radius)
    {
        var span = endAngle - startAngle;
        if (span <= 0.0)
        {
            return;
        }

        var steps = Math.Max(2, (int)Math.Ceiling(span / CadMath.DegreesToRadians(2.5)));
        for (var step = 1; step <= steps; step++)
        {
            var angle = startAngle + (span * step / steps);
            outline.Add(new Point3(Math.Cos(angle) * radius, Math.Sin(angle) * radius, 0.0));
        }
    }

    private static Point3 FromSlotLocal(double centerAngle, double radialDistance, double tangentOffset)
    {
        var radial = new Point3(Math.Cos(centerAngle), Math.Sin(centerAngle), 0.0);
        var tangent = new Point3(-Math.Sin(centerAngle), Math.Cos(centerAngle), 0.0);
        return (radial * radialDistance) + (tangent * tangentOffset);
    }

    private static void CreateDovetailSockets(ComObject part, BuildRequest request, List<string> warnings)
    {
        var rotor = request.Rotor;
        var attachment = request.BladeAttachment;
        var hubRadius = CadMath.MmToMeters(rotor.HubRadiusMm);
        var diskThickness = CadMath.MmToMeters(rotor.DiskThicknessMm);
        var clearance = CadMath.MmToMeters(attachment.SocketClearanceMm);
        var depth = CadMath.MmToMeters(attachment.DovetailDepthMm);
        var neckHalfWidth = CadMath.MmToMeters(attachment.DovetailNeckWidthMm + attachment.SocketClearanceMm) / 2.0;
        var baseHalfWidth = CadMath.MmToMeters(attachment.DovetailBaseWidthMm + attachment.SocketClearanceMm) / 2.0;
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");

        var failedCuts = 0;
        for (var index = 0; index < rotor.BladeCount; index++)
        {
            var angle = 2.0 * Math.PI * index / rotor.BladeCount;
            var radial = new Point3(Math.Cos(angle), Math.Sin(angle), 0.0);
            var tangent = new Point3(-Math.Sin(angle), Math.Cos(angle), 0.0);
            var outerCenter = radial * (hubRadius - clearance);
            var innerCenter = radial * (hubRadius - depth - clearance);
            var socketSketchName = $"Rotor_Dovetail_Socket_Profile_{index + 1:00}";

            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);
            DrawClosedPolyline(
                sketchManager,
                new[]
                {
                    outerCenter - tangent * neckHalfWidth,
                    innerCenter - tangent * baseHalfWidth,
                    innerCenter + tangent * baseHalfWidth,
                    outerCenter + tangent * neckHalfWidth
                });
            sketchManager.CallRaw("InsertSketch", true);
            TryNameActiveSketch(part, socketSketchName);

            if (!TryCutSocket(part, extension, socketSketchName, diskThickness, index + 1, out var failure))
            {
                failedCuts++;
                if (failedCuts <= 3)
                {
                    warnings.Add(failure);
                }
            }
        }

        if (failedCuts > 0)
        {
            warnings.Add($"Rotor dovetail socket cuts failed for {failedCuts} of {rotor.BladeCount} sockets; sketches were left for review.");
        }
    }

    private static bool TryCutSocket(
        ComObject part,
        ComObject extension,
        string sketchName,
        double diskThickness,
        int index,
        out string failure)
    {
        try
        {
            var socketCut = CreateSocketCut(part, diskThickness);
            socketCut.Set("Name", $"Rotor_Dovetail_Socket_{index:00}");
            failure = "";
            return true;
        }
        catch
        {
            // Fall back to named sketch selection below.
        }

        try
        {
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", sketchName, "SKETCH", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            var socketCut = CreateSocketCut(part, diskThickness);
            socketCut.Set("Name", $"Rotor_Dovetail_Socket_{index:00}");
            failure = "";
            return true;
        }
        catch (Exception ex)
        {
            failure = $"Rotor dovetail socket cut {index} failed; socket sketch was left for review: {ex.Message}";
            return false;
        }
    }

    private static ComObject CreateSocketCut(ComObject part, double diskThickness)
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
                        diskThickness * 1.5,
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

    private static void DrawClosedPolyline(ComObject sketchManager, IReadOnlyList<Point3> points)
    {
        for (var index = 0; index < points.Count; index++)
        {
            var start = points[index];
            var end = points[(index + 1) % points.Count];
            sketchManager.CallRaw("CreateLine", start.X, start.Y, start.Z, end.X, end.Y, end.Z);
        }
    }

    private static void TryNameActiveSketch(ComObject part, string name)
    {
        try
        {
            var selectionManager = part.GetObject("SelectionManager");
            var sketch = selectionManager.CallObject("GetSelectedObject6", 1, -1);
            sketch.Set("Name", name);
        }
        catch
        {
            // Naming is best effort; selection by name will report the real failure if needed.
        }
    }
}
