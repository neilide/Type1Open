using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class CompressorStackAssemblyBuilder
{
    private readonly SolidWorksConnector _connector;
    private readonly ParasolidExporter _exporter;

    public CompressorStackAssemblyBuilder(SolidWorksConnector connector, ParasolidExporter exporter)
    {
        _connector = connector;
        _exporter = exporter;
    }

    public CompressorStackBuildOutputs Build(
        BuildRequest request,
        CadOutputPaths outputPaths,
        List<string> warnings)
    {
        var rotorDirectory = Path.Combine(outputPaths.OutputDirectory, "rotor rows");
        var statorDirectory = Path.Combine(outputPaths.OutputDirectory, "stator rows");
        Directory.CreateDirectory(rotorDirectory);
        Directory.CreateDirectory(statorDirectory);
        TryCloseAllDocuments(warnings, "before stack row generation");

        var rotorPaths = new List<string>();
        var statorPaths = new List<string>();
        var rotorBuilder = new RotorBuilder(_connector);
        var statorBuilder = new StatorBuilder(_connector);
        ValidateRepresentativeRollout(request, warnings);

        foreach (var row in request.StageStack.Rows.OrderBy(row => row.StageIndex))
        {
            var rotorPath = Path.Combine(rotorDirectory, $"COMP_STAGE_{row.StageIndex:00}_INTEGRATED_BLISK.SLDPRT");
            if (IsUsableSavedPart(rotorPath))
            {
                warnings.Add($"Stage {row.StageIndex:00} integrated blisk rotor row already exists; reusing saved row part for stack assembly.");
            }
            else
            {
                if (File.Exists(rotorPath))
                {
                    warnings.Add($"Stage {row.StageIndex:00} integrated blisk rotor row file exists but is empty or incomplete; rebuilding it.");
                }

                try
                {
                    var rotorPart = _connector.CreatePart();
                    rotorBuilder.Build(rotorPart, CreateRotorRowRequest(request, row), warnings);
                    _exporter.SaveModel(rotorPart, rotorPath, warnings, $"stage {row.StageIndex:00} integrated blisk rotor row");
                }
                catch (Exception ex)
                {
                    throw new InvalidOperationException($"Stage {row.StageIndex:00} integrated blisk rotor row build failed: {ex.Message}", ex);
                }
            }
            rotorPaths.Add(rotorPath);
            TryCloseAllDocuments(warnings, $"after stage {row.StageIndex:00} rotor row save");

            var statorPath = Path.Combine(statorDirectory, $"COMP_STAGE_{row.StageIndex:00}_STATOR_ROW.SLDPRT");
            if (IsUsableSavedPart(statorPath))
            {
                warnings.Add($"Stage {row.StageIndex:00} lofted stator row already exists; reusing saved row part for stack assembly.");
            }
            else
            {
                if (File.Exists(statorPath))
                {
                    warnings.Add($"Stage {row.StageIndex:00} lofted stator row file exists but is empty or incomplete; rebuilding it.");
                }

                try
                {
                    var statorPart = _connector.CreatePart();
                    statorBuilder.BuildStatorPart(statorPart, row, warnings, request.PhysicalAssembly);
                    _exporter.SaveModel(statorPart, statorPath, warnings, $"stage {row.StageIndex:00} stator row");
                }
                catch (Exception ex)
                {
                    throw new InvalidOperationException($"Stage {row.StageIndex:00} lofted stator row build failed: {ex.Message}", ex);
                }
            }
            statorPaths.Add(statorPath);
            TryCloseAllDocuments(warnings, $"after stage {row.StageIndex:00} stator row save");

            warnings.Add($"Stage {row.StageIndex:00} rotor/stator row parts saved for stack assembly.");
        }

        var physicalAssemblyPathsByModuleStart = BuildPhysicalModulePlaceholderParts(request, outputPaths.OutputDirectory, warnings);
        var modulePaths = BuildStageModuleAssemblies(request, rotorPaths, statorPaths, physicalAssemblyPathsByModuleStart, outputPaths.OutputDirectory, warnings);
        TryCloseAllDocuments(warnings, "before top stack assembly creation");
        var assembly = _connector.CreateAssembly();
        for (var index = 0; index < modulePaths.Count; index++)
        {
            AddComponent(
                assembly,
                modulePaths[index],
                axialOffsetMeters: 0.0,
                rotationRadians: 0.0,
                warnings,
                $"COMPRESSOR_STAGE_MODULE_{index + 1:00}");
        }

        TryRebuild(assembly);
        _exporter.SaveModel(assembly, outputPaths.Assembly!, warnings, "32-stage compressor rotor/stator stack assembly");

        string? parasolidPath = null;
        if (request.SolidWorks.ExportParasolid)
        {
            _exporter.ExportParasolidModel(assembly, outputPaths.Parasolid, warnings);
            parasolidPath = outputPaths.Parasolid;
        }

        var stlPath = _exporter.TryExportStlModel(assembly, outputPaths.Stl, warnings);
        warnings.Add($"Compressor stack assembly inserted {modulePaths.Count} stage-module subassembly component(s) containing {rotorPaths.Count} rotor row part(s), {statorPaths.Count} lofted stator row part(s), and {physicalAssemblyPathsByModuleStart.Count} physical assembly placeholder part(s).");

        return new CompressorStackBuildOutputs(outputPaths.Assembly!, parasolidPath, stlPath, rotorPaths, statorPaths, physicalAssemblyPathsByModuleStart.Values.ToList());
    }

    private Dictionary<int, string> BuildPhysicalModulePlaceholderParts(
        BuildRequest request,
        string outputDirectory,
        List<string> warnings)
    {
        var pathsByModuleStart = new Dictionary<int, string>();
        if (!request.PhysicalAssembly.Enabled)
        {
            return pathsByModuleStart;
        }

        var orderedRows = request.StageStack.Rows.OrderBy(row => row.StageIndex).ToArray();
        var firstStage = orderedRows.First().StageIndex;
        var lastStage = orderedRows.Last().StageIndex;
        var physicalDirectory = Path.Combine(outputDirectory, "physical assembly");
        Directory.CreateDirectory(physicalDirectory);
        var physicalPath = Path.Combine(physicalDirectory, $"COMPRESSOR_OPTION_B_STAGE_{firstStage:00}_{lastStage:00}_PHYSICAL_ASSEMBLY_PLACEHOLDERS.SLDPRT");

        if (IsUsableSavedPart(physicalPath))
        {
            warnings.Add($"Physical assembly placeholder part for stages {firstStage:00}-{lastStage:00} already exists; reusing saved placeholder part.");
            pathsByModuleStart[firstStage] = physicalPath;
            return pathsByModuleStart;
        }

        if (File.Exists(physicalPath))
        {
            warnings.Add($"Physical assembly placeholder part for stages {firstStage:00}-{lastStage:00} exists but is empty or incomplete; rebuilding it.");
        }

        TryCloseAllDocuments(warnings, $"before physical assembly placeholder part {firstStage:00}-{lastStage:00} creation");
        try
        {
            var physicalPart = _connector.CreatePart();
            var physicalBuilder = new PhysicalAssemblyPlaceholderBuilder();
            physicalBuilder.BuildPhysicalModulePart(physicalPart, request, orderedRows, warnings);
            _exporter.SaveModel(physicalPart, physicalPath, warnings, $"physical assembly placeholder part stages {firstStage:00}-{lastStage:00}");
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Physical assembly placeholder part build failed for stages {firstStage:00}-{lastStage:00}: {ex.Message}", ex);
        }

        pathsByModuleStart[firstStage] = physicalPath;
        TryCloseAllDocuments(warnings, $"after physical assembly placeholder part {firstStage:00}-{lastStage:00} save");
        return pathsByModuleStart;
    }

    private List<string> BuildStageModuleAssemblies(
        BuildRequest request,
        IReadOnlyList<string> rotorPaths,
        IReadOnlyList<string> statorPaths,
        IReadOnlyDictionary<int, string> physicalAssemblyPathsByModuleStart,
        string outputDirectory,
        List<string> warnings)
    {
        var moduleDirectory = Path.Combine(outputDirectory, "stage modules");
        Directory.CreateDirectory(moduleDirectory);
        var modulePaths = new List<string>();
        var orderedRows = request.StageStack.Rows.OrderBy(row => row.StageIndex).ToArray();
        const int stagesPerModule = 8;

        for (var moduleStart = 0; moduleStart < orderedRows.Length; moduleStart += stagesPerModule)
        {
            var moduleRows = orderedRows.Skip(moduleStart).Take(stagesPerModule).ToArray();
            var firstStage = moduleRows.First().StageIndex;
            var lastStage = moduleRows.Last().StageIndex;
            var modulePath = Path.Combine(moduleDirectory, $"COMPRESSOR_OPTION_B_STAGE_{firstStage:00}_{lastStage:00}_ROTOR_STATOR_MODULE.SLDASM");

            if (IsUsableSavedPart(modulePath))
            {
                warnings.Add($"Compressor stage module {firstStage:00}-{lastStage:00} already exists; reusing saved subassembly.");
                modulePaths.Add(modulePath);
                continue;
            }

            TryCloseAllDocuments(warnings, $"before stage module {firstStage:00}-{lastStage:00} assembly creation");
            var moduleAssembly = _connector.CreateAssembly();
            for (var index = moduleStart; index < moduleStart + moduleRows.Length; index++)
            {
                var row = orderedRows[index];
                AddComponent(
                    moduleAssembly,
                    rotorPaths[index],
                    CadMath.MmToMeters(row.RotorAxialStationMm),
                    rotationRadians: row.StageIndex % 2 == 0 ? Math.PI / row.Rotor.BladeCount : 0.0,
                    warnings,
                    $"COMP_STAGE_{row.StageIndex:00}_ROTOR_ROW");
                AddComponent(
                    moduleAssembly,
                    statorPaths[index],
                    CadMath.MmToMeters(row.StatorAxialStationMm),
                    rotationRadians: Math.PI / row.Stator.VaneCount,
                    warnings,
                    $"COMP_STAGE_{row.StageIndex:00}_STATOR_ROW");
            }

            if (physicalAssemblyPathsByModuleStart.TryGetValue(firstStage, out var physicalPath))
            {
                AddComponent(
                    moduleAssembly,
                    physicalPath,
                    axialOffsetMeters: 0.0,
                    rotationRadians: 0.0,
                    warnings,
                    $"COMP_STAGE_{firstStage:00}_{lastStage:00}_PHYSICAL_ASSEMBLY_PLACEHOLDERS");
            }

            TryRebuild(moduleAssembly);
            _exporter.SaveModel(moduleAssembly, modulePath, warnings, $"compressor stage module {firstStage:00}-{lastStage:00}");
            modulePaths.Add(modulePath);
            var physicalComponentCount = physicalAssemblyPathsByModuleStart.ContainsKey(firstStage) ? 1 : 0;
            warnings.Add($"Compressor stage module {firstStage:00}-{lastStage:00} saved with {moduleRows.Length * 2} row component(s) and {physicalComponentCount} physical assembly placeholder component(s).");
            TryCloseAllDocuments(warnings, $"after stage module {firstStage:00}-{lastStage:00} save");
        }

        return modulePaths;
    }

    private static bool IsUsableSavedPart(string path)
    {
        try
        {
            return new FileInfo(path).Length > 1024;
        }
        catch
        {
            return false;
        }
    }

    private static void ValidateRepresentativeRollout(BuildRequest request, List<string> warnings)
    {
        var rowsByStage = request.StageStack.Rows.ToDictionary(row => row.StageIndex);
        var representativeStages = request.CadConstruction.SeriesRollout.RepresentativeStageIndices
            .Distinct()
            .OrderBy(stage => stage)
            .ToArray();

        warnings.Add($"Compressor stack rollout representative geometry stages: {string.Join(", ", representativeStages.Select(stage => stage.ToString("00")))}.");
        foreach (var stageIndex in representativeStages)
        {
            if (!rowsByStage.TryGetValue(stageIndex, out var row))
            {
                throw new InvalidOperationException($"Representative rollout stage {stageIndex:00} is not present in stage_stack.rows.");
            }

            ValidateRepresentativeRowEnvelope(row, warnings);
        }
    }

    private static void ValidateRepresentativeRowEnvelope(StageRowParameters row, List<string> warnings)
    {
        var rotorSpan = row.Rotor.TipRadiusMm - row.Rotor.HubRadiusMm;
        var statorSpan = row.Stator.TipRadiusMm - row.Stator.HubRadiusMm;
        if (rotorSpan <= 0.0)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} representative check failed: rotor span is {rotorSpan:0.###} mm.");
        }

        if (statorSpan <= 0.0)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} representative check failed: stator span is {statorSpan:0.###} mm.");
        }

        if (row.Stator.TipRadiusMm > row.Stator.CasingInnerRadiusMm)
        {
            throw new InvalidOperationException($"Stage {row.StageIndex:00} representative check failed: stator vane tip radius is outside support ring inner radius.");
        }

        warnings.Add(
            $"Stage {row.StageIndex:00} representative envelope check: rotor span={rotorSpan:0.###} mm, stator span={statorSpan:0.###} mm, stator tip/casing inner={row.Stator.TipRadiusMm:0.###}/{row.Stator.CasingInnerRadiusMm:0.###} mm.");
    }

    private void TryCloseAllDocuments(List<string> warnings, string context)
    {
        try
        {
            _connector.CloseAllDocuments();
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks CloseAllDocuments failed {context}; continuing with resume-safe stack workflow: {ex.Message}");
        }
    }

    private static BuildRequest CreateRotorRowRequest(BuildRequest stackRequest, StageRowParameters row)
    {
        return new BuildRequest
        {
            ProjectName = $"{stackRequest.ProjectName}_Stage_{row.StageIndex:00}",
            MachineType = stackRequest.MachineType,
            Units = stackRequest.Units,
            SolidWorks = stackRequest.SolidWorks,
            CadConstruction = new CadConstructionSettings
            {
                Mode = "integrated_blisk",
                FeatureMaturity = stackRequest.CadConstruction.FeatureMaturity,
                SeriesRollout = stackRequest.CadConstruction.SeriesRollout
            },
            Rotor = row.Rotor,
            BladeAttachment = new BladeAttachmentParameters
            {
                DovetailDepthMm = 0.0,
                DovetailNeckWidthMm = 0.0,
                DovetailBaseWidthMm = 0.0,
                SocketClearanceMm = 0.0
            }
        };
    }

    private void AddComponent(
        ComObject assembly,
        string partPath,
        double axialOffsetMeters,
        double rotationRadians,
        List<string> warnings,
        string label)
    {
        var component = TryInsertComponent(assembly, partPath, label)
            ?? InsertComponentAfterOpenFallback(assembly, partPath, warnings, label);
        TryNameComponent(component, label, warnings);
        var transform = _connector.CreateTransform(BuildTransform(rotationRadians, axialOffsetMeters));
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
                warnings.Add($"Compressor stack assembly could not place {label} at axial offset {axialOffsetMeters * 1000.0:0.###} mm: {ex.Message}");
            }
        }
    }

    private ComObject InsertComponentAfterOpenFallback(ComObject assembly, string partPath, List<string> warnings, string label)
    {
        TryEnsurePartLoaded(partPath, warnings, label);
        return InsertComponent(assembly, partPath, label);
    }

    private void TryEnsurePartLoaded(string path, List<string> warnings, string label)
    {
        try
        {
            _connector.OpenDocument(path);
        }
        catch (Exception ex)
        {
            warnings.Add($"Compressor stack assembly could not silently reopen {label}; using active SolidWorks session copy if available: {ex.Message}");
        }
    }

    private static ComObject InsertComponent(ComObject assembly, string partPath, string label)
    {
        return TryInsertComponent(assembly, partPath, label)
            ?? throw new InvalidOperationException($"Could not insert {label} component '{partPath}'.");
    }

    private static ComObject? TryInsertComponent(ComObject assembly, string partPath, string label)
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

        return null;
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
                return;
            }
            catch (Exception ex)
            {
                warnings.Add($"Compressor stack assembly could not assign deterministic component name '{label}': {ex.Message}");
            }
        }
    }

    private static void TryRebuild(ComObject assembly)
    {
        try
        {
            assembly.CallRaw("ForceRebuild3", false);
        }
        catch
        {
            assembly.CallRaw("EditRebuild3");
        }
    }

    private static double[] BuildTransform(double rotationRadians, double axialOffsetMeters)
    {
        var cos = Math.Cos(rotationRadians);
        var sin = Math.Sin(rotationRadians);
        return new[]
        {
            cos, -sin, 0.0,
            sin, cos, 0.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, axialOffsetMeters,
            1.0,
            0.0, 0.0, 0.0
        };
    }
}

public sealed record CompressorStackBuildOutputs(
    string AssemblyPath,
    string? ParasolidPath,
    string? StlPath,
    List<string> RotorPartPaths,
    List<string> StatorPartPaths,
    List<string> PhysicalAssemblyPartPaths);
