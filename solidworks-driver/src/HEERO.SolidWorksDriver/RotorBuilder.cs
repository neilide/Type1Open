using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class RotorBuilder
{
    private readonly BladeBuilder _bladeBuilder = new();

    public void Build(ComObject part, BuildRequest request, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateHubDiskWithBore(part, request);
        _bladeBuilder.CreateBlade(part, request, warnings);
        _bladeBuilder.PatternBlade(part, request.Rotor.BladeCount, warnings);
        part.CallRaw("ForceRebuild3", false);
    }

    public void BuildRotorPart(ComObject part, BuildRequest request, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        CreateSocketedHubDiskWithBore(part, request, warnings);
        part.CallRaw("ForceRebuild3", false);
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

    private static void CreateHubDiskWithBore(ComObject part, BuildRequest request)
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

        feature.Set("Name", "Rotor_Hub_Revolve");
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
