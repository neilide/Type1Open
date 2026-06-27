using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

/// <summary>
/// Builds spec-driven stator lamination sheets, slot coil solids, and review-coupon assemblies from motor_section JSON.
/// </summary>
public sealed class StatorCoilAndLaminationBuilder
{
    private readonly SolidWorksConnector _connector;
    private readonly ParasolidExporter _exporter;

    public StatorCoilAndLaminationBuilder(SolidWorksConnector connector, ParasolidExporter exporter)
    {
        _connector = connector;
        _exporter = exporter;
    }

    public StatorCoilAndLaminationBuildOutputs Build(
        StatorMotorGeometry geometry,
        MotorSectionParameters section,
        StatorUnitCellOutputPaths paths,
        List<string> warnings)
    {
        Directory.CreateDirectory(paths.OutputDirectory);

        var laminationPart = _connector.CreatePart();
        BuildLaminationSheetPart(laminationPart, geometry, warnings);
        _exporter.SaveModel(laminationPart, paths.LaminationSheetPart, warnings, "stator lamination sheet");

        string? coilPartPath = null;
        if (section.IncludeWindingPackSolids)
        {
            var coilPart = _connector.CreatePart();
            BuildSlotCoilPart(coilPart, geometry.SlotCoils[0], warnings);
            coilPartPath = paths.SlotCoilPart;
            _exporter.SaveModel(coilPart, coilPartPath, warnings, "stator slot coil solid");
        }

        TryCloseAllDocuments(warnings, "before stator unit-cell assembly");

        var assembly = _connector.CreateAssembly();
        var stageId = section.StageIndex.ToString("00");
        for (var index = 0; index < geometry.LaminationStackCount; index++)
        {
            var axialCenterMm = geometry.ResolveLaminationAxialCenterMm(index);
            AddComponentAtTranslation(
                assembly,
                paths.LaminationSheetPart,
                CadMath.MmToMeters(0.0),
                CadMath.MmToMeters(axialCenterMm),
                CadMath.MmToMeters(0.0),
                warnings,
                $"COMP_STAGE_{stageId}_LAMINATION_SHEET_{index + 1:00}");
        }

        if (section.IncludeWindingPackSolids && coilPartPath is not null)
        {
            for (var index = 0; index < geometry.SlotCoils.Count; index++)
            {
                var coil = geometry.SlotCoils[index];
                AddComponentAtTranslation(
                    assembly,
                    coilPartPath,
                    CadMath.MmToMeters(coil.CenterXMm),
                    CadMath.MmToMeters(0.0),
                    CadMath.MmToMeters(0.0),
                    warnings,
                    $"COMP_STAGE_{stageId}_STATOR_SLOT_COIL_{index + 1:00}");
            }
        }

        TryRebuild(assembly);
        _exporter.SaveModel(assembly, paths.Assembly, warnings, "stator unit-cell lamination and coil assembly");

        string? parasolidPath = null;
        if (paths.ExportParasolid)
        {
            _exporter.ExportParasolidModel(assembly, paths.Parasolid, warnings);
            parasolidPath = paths.Parasolid;
        }

        var stlPath = _exporter.TryExportStlModel(assembly, paths.Stl, warnings);
        warnings.Add(
            $"Stator unit-cell assembly built from motor_section spec: {geometry.LaminationStackCount} lamination-sheet instances, " +
            $"{geometry.SlotCoils.Count} slot coil instance(s), {geometry.UnitCellToothCount} teeth / {geometry.UnitCellSlotCount} slots.");
        warnings.Add(
            "Coupon axes remain X=tangential, Y=axial lamination stack, radial depth from bore; feed any motor_section JSON to regenerate coils and laminations.");

        return new StatorCoilAndLaminationBuildOutputs(
            paths.Assembly,
            paths.LaminationSheetPart,
            coilPartPath,
            parasolidPath,
            stlPath);
    }

    private static void BuildLaminationSheetPart(ComObject part, StatorMotorGeometry geometry, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        var outline = geometry.BuildLaminationOutlinePoints();
        try
        {
            CreateLaminationSheetExtrusion(
                part,
                outline,
                geometry.LaminationSheetThicknessMm,
                "STATOR_LAMINATION_SHEET_IRON_PROFILE");
            AddSlotCutoutSketch(part, geometry, warnings);
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped lamination-sheet iron profile: {ex.Message}");
        }

        TryRebuild(part);
    }

    private static void AddSlotCutoutSketch(ComObject part, StatorMotorGeometry geometry, List<string> warnings)
    {
        try
        {
            var extension = part.GetObject("Extension");
            var sketchManager = part.GetObject("SketchManager");
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            sketchManager.CallRaw("InsertSketch", true);

            foreach (var slotCenter in geometry.SlotCenterXMm)
            {
                var halfWidth = geometry.SlotBodyWidthMm / 2.0;
                var shoeBottomMm = geometry.RadialOuterMm - geometry.Source.StatorToothShoeDepthMm;
                DrawRectangleLines(
                    sketchManager,
                    slotCenter - halfWidth,
                    geometry.YokeDepthMm,
                    slotCenter + halfWidth,
                    shoeBottomMm);
            }

            sketchManager.CallRaw("InsertSketch", true);
            TryNameActiveSketch(part, "STATOR_LAMINATION_SHEET_SLOT_CUTOUT_PROFILE");
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks could not add slot cutout reference sketch on lamination sheet: {ex.Message}");
        }
    }

    private static void BuildSlotCoilPart(ComObject part, StatorSlotCoilGeometry coil, List<string> warnings)
    {
        TrySetDisplayUnits(part, warnings);
        try
        {
            var extension = part.GetObject("Extension");
            part.CallRaw("ClearSelection2", true);
            extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
            var radialCenterMm = (coil.RadialStartMm + coil.RadialEndMm) / 2.0;
            var radialDepthMm = coil.RadialEndMm - coil.RadialStartMm;
            DrawRectangleSketchAndExtrude(
                part,
                0.0,
                radialCenterMm,
                coil.TangentialWidthMm,
                radialDepthMm,
                coil.AxialLengthMm,
                "STATOR_SLOT_COIL_SOLID_PACK");
            TryRebuild(part);
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks skipped slot coil solid: {ex.Message}");
        }
    }

    private static void CreateLaminationSheetExtrusion(
        ComObject part,
        List<(double X, double Radial)> outlinePoints,
        double sheetThicknessMm,
        string featureName)
    {
        var extension = part.GetObject("Extension");
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var halfThickness = CadMath.MmToMeters(sheetThicknessMm / 2.0);

        part.CallRaw("ClearSelection2", true);
        extension.CallRaw("SelectByID2", "Front Plane", "PLANE", 0.0, 0.0, 0.0, false, 0, ComObject.NullDispatch, 0);
        sketchManager.CallRaw("InsertSketch", true);

        for (var index = 0; index < outlinePoints.Count; index++)
        {
            var start = outlinePoints[index];
            var end = outlinePoints[(index + 1) % outlinePoints.Count];
            sketchManager.CallRaw(
                "CreateLine",
                CadMath.MmToMeters(start.X),
                CadMath.MmToMeters(start.Radial),
                0.0,
                CadMath.MmToMeters(end.X),
                CadMath.MmToMeters(end.Radial),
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
                halfThickness,
                halfThickness,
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
            throw new InvalidOperationException("SolidWorks could not extrude the lamination-sheet iron profile on the Front plane.");
        }

        ComObject.Wrap(featureResult, "FeatureExtrusion2").Set("Name", featureName);
    }

    private static void DrawRectangleLines(
        ComObject sketchManager,
        double leftMm,
        double bottomMm,
        double rightMm,
        double topMm)
    {
        var left = CadMath.MmToMeters(leftMm);
        var right = CadMath.MmToMeters(rightMm);
        var bottom = CadMath.MmToMeters(bottomMm);
        var top = CadMath.MmToMeters(topMm);
        sketchManager.CallRaw("CreateLine", left, bottom, 0.0, right, bottom, 0.0);
        sketchManager.CallRaw("CreateLine", right, bottom, 0.0, right, top, 0.0);
        sketchManager.CallRaw("CreateLine", right, top, 0.0, left, top, 0.0);
        sketchManager.CallRaw("CreateLine", left, top, 0.0, left, bottom, 0.0);
    }

    private static void DrawRectangleSketchAndExtrude(
        ComObject part,
        double centerXMm,
        double centerRadialMm,
        double tangentialWidthMm,
        double radialDepthMm,
        double axialLengthMm,
        string featureName)
    {
        var sketchManager = part.GetObject("SketchManager");
        var featureManager = part.GetObject("FeatureManager");
        var centerX = CadMath.MmToMeters(centerXMm);
        var centerRadial = CadMath.MmToMeters(centerRadialMm);
        var halfWidth = CadMath.MmToMeters(tangentialWidthMm / 2.0);
        var halfRadialDepth = CadMath.MmToMeters(radialDepthMm / 2.0);
        var halfAxialLength = CadMath.MmToMeters(axialLengthMm / 2.0);
        var left = centerX - halfWidth;
        var right = centerX + halfWidth;
        var bottom = centerRadial - halfRadialDepth;
        var top = centerRadial + halfRadialDepth;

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
            halfAxialLength,
            halfAxialLength,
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

    private void AddComponentAtTranslation(
        ComObject assembly,
        string partPath,
        double translateXMeters,
        double translateYMeters,
        double translateZMeters,
        List<string> warnings,
        string label)
    {
        TryEnsurePartLoaded(partPath, warnings, label);
        var component = InsertComponent(assembly, partPath, label);
        TryNameComponent(component, label, warnings);
        var transform = _connector.CreateTransform(BuildTranslationTransform(translateXMeters, translateYMeters, translateZMeters));
        try
        {
            component.Set("Transform2", transform.Raw);
        }
        catch
        {
            try
            {
                component.CallRaw("SetTransformAndSolve2", transform.Raw);
            }
            catch (Exception ex)
            {
                warnings.Add($"Stator unit-cell assembly could not place {label}: {ex.Message}");
            }
        }
    }

    private void TryEnsurePartLoaded(string path, List<string> warnings, string label)
    {
        try
        {
            _connector.OpenPart(path);
        }
        catch (Exception ex)
        {
            warnings.Add($"Stator unit-cell assembly could not silently reopen {label}; using SolidWorks insertion by path: {ex.Message}");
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
        }
        catch (Exception ex)
        {
            warnings.Add($"Could not rename assembly component '{label}': {ex.Message}");
        }
    }

    private static double[] BuildTranslationTransform(double xMeters, double yMeters, double zMeters)
    {
        return new[]
        {
            1.0, 0.0, 0.0,
            0.0, 1.0, 0.0,
            0.0, 0.0, 1.0,
            xMeters, yMeters, zMeters,
            1.0,
            0.0, 0.0, 0.0
        };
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

public sealed record StatorUnitCellOutputPaths(
    string OutputDirectory,
    string LaminationSheetPart,
    string SlotCoilPart,
    string Assembly,
    string Parasolid,
    string Stl,
    bool ExportParasolid);

public sealed record StatorCoilAndLaminationBuildOutputs(
    string AssemblyPath,
    string LaminationSheetPartPath,
    string? SlotCoilPartPath,
    string? ParasolidPath,
    string? StlPath);
