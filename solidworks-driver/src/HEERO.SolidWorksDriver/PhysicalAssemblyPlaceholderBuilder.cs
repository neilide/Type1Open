using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class PhysicalAssemblyPlaceholderBuilder
{
    public void BuildPhysicalModulePart(
        ComObject part,
        BuildRequest request,
        IReadOnlyList<StageRowParameters> rows,
        List<string> warnings)
    {
        if (!request.PhysicalAssembly.Enabled)
        {
            return;
        }

        TrySetDisplayUnits(part, warnings);
        var orderedRows = rows.OrderBy(row => row.StageIndex).ToArray();
        var physical = request.PhysicalAssembly;
        var moduleStartZ = Math.Max(0.0, orderedRows.Min(row => row.RotorAxialStationMm) - physical.TorquePath.ModuleMarginMm);
        var moduleEndZ = orderedRows.Max(row => Math.Max(
            row.RotorAxialStationMm + row.Rotor.DiskThicknessMm / 2.0,
            row.StatorAxialStationMm + row.Stator.AxialThicknessMm / 2.0)) + physical.TorquePath.ModuleMarginMm;
        var moduleDepth = moduleEndZ - moduleStartZ;
        var centralRadius = physical.TorquePath.CentralDiameterMm / 2.0;

        CreateCylinder(
            part,
            "PHYSICAL_CENTRAL_TORQUE_PATH_SHAFT",
            centralRadius,
            moduleStartZ,
            moduleDepth);
        CreateAnnularBand(
            part,
            "PHYSICAL_ROTOR_DRUM_BODY_PLACEHOLDER",
            centralRadius,
            physical.TorquePath.ModuleBodyOuterRadiusMm,
            moduleStartZ,
            moduleDepth);

        CreateModuleInterfaceBodies(part, physical, moduleStartZ, moduleEndZ);
        foreach (var row in orderedRows)
        {
            CreateStatorCarrier(part, row, physical);
            CreateSealLandAndStationarySeal(part, row, physical);
        }

        CreateCasingMarkers(part, physical, moduleStartZ, moduleEndZ, warnings);
        part.CallRaw("ForceRebuild3", false);
        warnings.Add($"Physical assembly placeholder module created for stages {orderedRows.First().StageIndex:00}-{orderedRows.Last().StageIndex:00}: central torque path, module pilots, face-coupling placeholders, stator carriers, seal lands, stationary seals, and casing/service markers.");
        warnings.Add("Physical assembly curvic/Hirth coupling, split casing, seal teeth, brush/honeycomb details, and interference validation remain placeholders only.");
    }

    private static void TrySetDisplayUnits(ComObject part, List<string> warnings)
    {
        try
        {
            part.CallRaw("SetUnits", 0, 1, 0, 0, false);
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not set physical assembly placeholder display units to millimeters automatically: {ex.Message}");
        }
    }

    private static void CreateModuleInterfaceBodies(
        ComObject part,
        PhysicalAssemblyParameters physical,
        double moduleStartZ,
        double moduleEndZ)
    {
        var centralRadius = physical.TorquePath.CentralDiameterMm / 2.0;
        var pilotDepth = physical.RotorModuleInterface.PilotAxialDepthMm;
        var faceDepth = physical.RotorModuleInterface.FaceCouplingAxialDepthMm;

        CreateAnnularBand(
            part,
            "PHYSICAL_FRONT_MODULE_PILOT_COLLAR",
            centralRadius,
            physical.RotorModuleInterface.PilotOuterRadiusMm,
            moduleStartZ,
            pilotDepth);
        CreateAnnularBand(
            part,
            "PHYSICAL_REAR_MODULE_PILOT_COLLAR",
            centralRadius,
            physical.RotorModuleInterface.PilotOuterRadiusMm,
            Math.Max(moduleStartZ, moduleEndZ - pilotDepth),
            pilotDepth);
        CreateAnnularBand(
            part,
            "PHYSICAL_FRONT_BOLTED_CURVIC_FACE_COUPLING_PLACEHOLDER",
            physical.RotorModuleInterface.PilotOuterRadiusMm,
            physical.RotorModuleInterface.FaceCouplingOuterRadiusMm,
            moduleStartZ + pilotDepth,
            faceDepth);
        CreateAnnularBand(
            part,
            "PHYSICAL_REAR_BOLTED_CURVIC_FACE_COUPLING_PLACEHOLDER",
            physical.RotorModuleInterface.PilotOuterRadiusMm,
            physical.RotorModuleInterface.FaceCouplingOuterRadiusMm,
            Math.Max(moduleStartZ, moduleEndZ - pilotDepth - faceDepth),
            faceDepth);
    }

    private static void CreateStatorCarrier(
        ComObject part,
        StageRowParameters row,
        PhysicalAssemblyParameters physical)
    {
        if (!physical.StatorCarrier.Enabled)
        {
            return;
        }

        var stator = row.Stator;
        CreateAnnularBand(
            part,
            $"COMP_STAGE_{row.StageIndex:00}_PHYSICAL_STATOR_CARRIER_SLEEVE",
            stator.CasingOuterRadiusMm,
            stator.CasingOuterRadiusMm + physical.StatorCarrier.CarrierExtraRadialMm,
            row.StatorAxialStationMm - stator.AxialThicknessMm / 2.0,
            stator.AxialThicknessMm);
    }

    private static void CreateSealLandAndStationarySeal(
        ComObject part,
        StageRowParameters row,
        PhysicalAssemblyParameters physical)
    {
        if (!physical.InterstageSeal.Enabled)
        {
            return;
        }

        var shroudOuterRadius = row.Stator.HubRadiusMm - physical.InnerShroud.OuterClearanceToStatorHubMm;
        CreateAnnularBand(
            part,
            $"COMP_STAGE_{row.StageIndex:00}_PHYSICAL_ROTOR_SEAL_LAND_PLACEHOLDER",
            physical.InnerShroud.InnerRadiusMm,
            physical.InterstageSeal.SealLandOuterRadiusMm,
            row.StatorAxialStationMm - physical.InterstageSeal.SealLandAxialDepthMm / 2.0,
            physical.InterstageSeal.SealLandAxialDepthMm);
        CreateAnnularBand(
            part,
            $"COMP_STAGE_{row.StageIndex:00}_PHYSICAL_STATIONARY_INTERSTAGE_SEAL_PLACEHOLDER",
            physical.InterstageSeal.SealLandOuterRadiusMm,
            Math.Min(physical.InterstageSeal.StationarySealOuterRadiusMm, shroudOuterRadius),
            row.StatorAxialStationMm - physical.InterstageSeal.StationarySealAxialDepthMm / 2.0,
            physical.InterstageSeal.StationarySealAxialDepthMm);
    }

    private static void CreateCasingMarkers(
        ComObject part,
        PhysicalAssemblyParameters physical,
        double moduleStartZ,
        double moduleEndZ,
        List<string> warnings)
    {
        if (!physical.CasingPlaceholder.Enabled)
        {
            return;
        }

        var markerInnerRadius = physical.CasingPlaceholder.ServiceAccessMarkerRadiusMm - 2.0;
        var markerOuterRadius = physical.CasingPlaceholder.ServiceAccessMarkerRadiusMm + 2.0;
        TryCreateAnnularBand(
            part,
            "PHYSICAL_FRONT_CASING_SPLIT_SERVICE_MARKER",
            markerInnerRadius,
            markerOuterRadius,
            moduleStartZ,
            4.0,
            warnings);
        TryCreateAnnularBand(
            part,
            "PHYSICAL_REAR_CASING_SPLIT_SERVICE_MARKER",
            markerInnerRadius,
            markerOuterRadius,
            Math.Max(moduleStartZ, moduleEndZ - 4.0),
            4.0,
            warnings);
    }

    private static void TryCreateAnnularBand(
        ComObject part,
        string name,
        double innerRadiusMm,
        double outerRadiusMm,
        double startZMm,
        double depthMm,
        List<string> warnings)
    {
        try
        {
            CreateAnnularBand(part, name, innerRadiusMm, outerRadiusMm, startZMm, depthMm);
        }
        catch (Exception ex)
        {
            warnings.Add($"{name} casing/service marker placeholder was skipped after SolidWorks failed to create its extrusion: {ex.Message}");
        }
    }

    private static void CreateCylinder(ComObject part, string name, double radiusMm, double startZMm, double depthMm)
    {
        SketchCircularProfile(part, name, startZMm, outerRadiusMm: radiusMm, innerRadiusMm: null);
        var feature = CreateExtrusion(part.GetObject("FeatureManager"), CadMath.MmToMeters(depthMm));
        TryNameFeature(feature, name);
    }

    private static void CreateAnnularBand(
        ComObject part,
        string name,
        double innerRadiusMm,
        double outerRadiusMm,
        double startZMm,
        double depthMm)
    {
        if (outerRadiusMm <= innerRadiusMm || depthMm <= 0.0)
        {
            throw new InvalidOperationException($"{name} has invalid annular geometry: inner={innerRadiusMm:0.###} mm, outer={outerRadiusMm:0.###} mm, depth={depthMm:0.###} mm.");
        }

        SketchCircularProfile(part, name, startZMm, outerRadiusMm, innerRadiusMm);
        var feature = CreateExtrusion(part.GetObject("FeatureManager"), CadMath.MmToMeters(depthMm));
        TryNameFeature(feature, name);
    }

    private static void SketchCircularProfile(
        ComObject part,
        string name,
        double startZMm,
        double outerRadiusMm,
        double? innerRadiusMm)
    {
        var planeName = SelectAxialStartPlane(part, name, startZMm);
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", planeName, "PLANE", 0.0, 0.0, CadMath.MmToMeters(startZMm), false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);
        sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, CadMath.MmToMeters(outerRadiusMm));
        if (innerRadiusMm is not null)
        {
            sketchManager.CallRaw("CreateCircleByRadius", 0.0, 0.0, 0.0, CadMath.MmToMeters(innerRadiusMm.Value));
        }

        TryNameActiveSketch(part, $"{name}_PROFILE");
        sketchManager.CallRaw("InsertSketch", true);
    }

    private static string SelectAxialStartPlane(ComObject part, string name, double startZMm)
    {
        if (Math.Abs(startZMm) < 1e-6)
        {
            return "Front Plane";
        }

        var safeName = $"{name}_START_PLANE".Replace("-", "_").Replace(".", "_");
        var extension = part.GetObject("Extension");
        var featureManager = part.GetObject("FeatureManager");
        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        var plane = featureManager.CallObject("InsertRefPlane", 8, CadMath.MmToMeters(startZMm), 0, 0, 0, 0);
        TryNameFeature(plane, safeName);
        return safeName;
    }

    private static ComObject CreateExtrusion(ComObject featureManager, double depth)
    {
        return featureManager.CallObject(
            "FeatureExtrusion2",
            true,
            false,
            false,
            6,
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
            true,
            0,
            0.0,
            false);
    }

    private static void TryNameFeature(ComObject feature, string name)
    {
        try
        {
            feature.Set("Name", name);
        }
        catch
        {
            // Feature names are traceability aids; geometry creation is the authoritative result.
        }
    }

    private static void TryNameActiveSketch(ComObject part, string name)
    {
        try
        {
            var sketch = part.GetObject("IGetActiveSketch2");
            sketch.Set("Name", name);
        }
        catch
        {
            // Sketch naming is useful but not required for placeholder geometry.
        }
    }
}
