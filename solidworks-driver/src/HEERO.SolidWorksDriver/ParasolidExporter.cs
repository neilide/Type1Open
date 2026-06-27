using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class ParasolidExporter
{
    public CadOutputPaths GetOutputPaths(BuildRequest request)
    {
        var outputDirectory = Path.GetFullPath(Path.Combine(request.SolidWorks.OutputDirectory, request.ProjectName));
        var stlDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "STL files", request.ProjectName);
        var printerDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "3D printer CAD files", request.ProjectName);
        Directory.CreateDirectory(outputDirectory);
        Directory.CreateDirectory(stlDirectory);
        Directory.CreateDirectory(printerDirectory);

        if (request.CadConstruction.Mode == "integrated_blisk")
        {
            var integratedBliskPart = Path.Combine(outputDirectory, "COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT");
            return new CadOutputPaths(
                outputDirectory,
                integratedBliskPart,
                null,
                null,
                Path.Combine(outputDirectory, "COMP_STAGE_01_INTEGRATED_BLISK.x_t"),
                Path.Combine(stlDirectory, "COMP_STAGE_01_INTEGRATED_BLISK.stl"),
                integratedBliskPart,
                printerDirectory,
                Path.Combine(printerDirectory, "COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.SLDPRT"),
                Path.Combine(printerDirectory, "COMP_STAGE_01_INTEGRATED_BLISK_1_10_PRINT.stl"));
        }

        if (request.CadConstruction.Mode == "compressor_stack_assembly")
        {
            var stackName = request.PhysicalAssembly.Enabled
                ? $"COMPRESSOR_OPTION_B_STAGE_{request.PhysicalAssembly.RepresentativeStartStageIndex:00}_{request.PhysicalAssembly.RepresentativeEndStageIndex:00}_PHYSICAL_ASSEMBLY_MODULE"
                : "COMPRESSOR_OPTION_B_32_STAGE_ROTOR_STATOR_STACK";
            var assembly = Path.Combine(outputDirectory, $"{stackName}.SLDASM");
            return new CadOutputPaths(
                outputDirectory,
                Path.Combine(outputDirectory, "rotor rows", "COMP_STAGE_01_INTEGRATED_BLISK.SLDPRT"),
                null,
                assembly,
                Path.Combine(outputDirectory, $"{stackName}.x_t"),
                Path.Combine(stlDirectory, $"{stackName}.stl"),
                null,
                printerDirectory,
                null,
                null);
        }

        if (request.CadConstruction.Mode == "cassette_motor_section")
        {
            var stageId = request.MotorSection.StageIndex.ToString("00");
            if (request.MotorSection.BuildScope == "stator_unit_cell")
            {
                var unitCellAssembly = Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_UNIT_CELL_REVIEW.SLDASM");
                var laminationSheet = Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_LAMINATION_SHEET.SLDPRT");
                var slotCoil = Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_SLOT_COIL.SLDPRT");
                return new CadOutputPaths(
                    outputDirectory,
                    slotCoil,
                    laminationSheet,
                    unitCellAssembly,
                    Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_UNIT_CELL_REVIEW.x_t"),
                    Path.Combine(stlDirectory, $"COMP_STAGE_{stageId}_STATOR_UNIT_CELL_REVIEW.stl"),
                    null,
                    printerDirectory,
                    null,
                    null);
            }

            if (request.MotorSection.BuildScope == "stator_lamination_sheet")
            {
                var laminationSheet = Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_FULL_RING_LAMINATION_SHEET.SLDPRT");
                return new CadOutputPaths(
                    outputDirectory,
                    laminationSheet,
                    laminationSheet,
                    laminationSheet,
                    Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_STATOR_FULL_RING_LAMINATION_SHEET.x_t"),
                    Path.Combine(stlDirectory, $"COMP_STAGE_{stageId}_STATOR_FULL_RING_LAMINATION_SHEET.stl"),
                    null,
                    printerDirectory,
                    null,
                    null);
            }

            var assembly = Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_CASSETTE_MOTOR_SECTION.SLDASM");
            return new CadOutputPaths(
                outputDirectory,
                Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_INDUCTION_ROTOR_SECTION.SLDPRT"),
                Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_MOTOR_STATOR_SECTION.SLDPRT"),
                assembly,
                Path.Combine(outputDirectory, $"COMP_STAGE_{stageId}_CASSETTE_MOTOR_SECTION.x_t"),
                Path.Combine(stlDirectory, $"COMP_STAGE_{stageId}_CASSETTE_MOTOR_SECTION.stl"),
                null,
                printerDirectory,
                null,
                null);
        }

        if (request.CadConstruction.Mode == "kernel_geometry_release")
        {
            var partBasename = request.KernelRelease.PartBasename;
            var nativePart = Path.Combine(outputDirectory, $"{partBasename}.SLDPRT");
            return new CadOutputPaths(
                outputDirectory,
                nativePart,
                nativePart,
                nativePart,
                Path.Combine(outputDirectory, $"{partBasename}.x_t"),
                Path.Combine(stlDirectory, $"{partBasename}.stl"),
                null,
                printerDirectory,
                null,
                null);
        }

        return new CadOutputPaths(
            outputDirectory,
            Path.Combine(outputDirectory, "COMP_STAGE_01_ROTOR.SLDPRT"),
            Path.Combine(outputDirectory, "COMP_STAGE_01_BLADE.SLDPRT"),
            Path.Combine(outputDirectory, "COMP_STAGE_01_ROTOR_ASSEMBLY.SLDASM"),
            Path.Combine(outputDirectory, "COMP_STAGE_01_ROTOR_ASSEMBLY.x_t"),
            Path.Combine(stlDirectory, "COMP_STAGE_01_ROTOR_ASSEMBLY.stl"),
            null,
            printerDirectory,
            null,
            null);
    }

    public void SaveModel(ComObject model, string path, List<string> warnings, string label)
    {
        try
        {
            var status = model.CallRaw("SaveAs3", path, 0, 2);
            if (status is bool boolStatus && !boolStatus)
            {
                warnings.Add($"SolidWorks SaveAs3 returned false while saving {label}.");
            }

            VerifyFileExists(path, label);
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to save {label} '{path}': {ex.Message}", ex);
        }
    }

    public void ExportParasolidModel(ComObject model, string path, List<string> warnings)
    {
        ExportParasolid(model, path, warnings);
    }

    public string? TryExportStlModel(ComObject model, string path, List<string> warnings)
    {
        try
        {
            var status = model.CallRaw("SaveAs3", path, 0, 2);
            if (status is bool boolStatus && !boolStatus)
            {
                warnings.Add("SolidWorks SaveAs3 returned false while exporting STL.");
                return null;
            }

            VerifyFileExists(path, "STL export");

            return path;
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks STL export failed: {ex.Message}");
            return null;
        }
    }

    public (string? NativePart, string? Parasolid) SaveAndExport(ComObject part, BuildRequest request, List<string> warnings)
    {
        var outputDirectory = Path.Combine(request.SolidWorks.OutputDirectory, request.ProjectName);
        Directory.CreateDirectory(outputDirectory);

        var nativePath = Path.Combine(outputDirectory, "COMP_STAGE_01_ROTOR.SLDPRT");
        var parasolidPath = Path.Combine(outputDirectory, "COMP_STAGE_01_ROTOR.x_t");

        string? savedNativePath = null;
        string? savedParasolidPath = null;

        if (request.SolidWorks.SaveNative)
        {
            SaveNative(part, nativePath, warnings);
            savedNativePath = nativePath;
        }

        if (request.SolidWorks.ExportParasolid)
        {
            ExportParasolid(part, parasolidPath, warnings);
            savedParasolidPath = parasolidPath;
        }

        return (savedNativePath, savedParasolidPath);
    }

    private static void SaveNative(ComObject part, string path, List<string> warnings)
    {
        try
        {
            var status = part.CallRaw("SaveAs3", path, 0, 2);
            if (status is bool boolStatus && !boolStatus)
            {
                warnings.Add("SolidWorks SaveAs3 returned false while saving the native part.");
            }
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to save native SolidWorks part '{path}': {ex.Message}", ex);
        }
    }

    private static void ExportParasolid(ComObject part, string path, List<string> warnings)
    {
        try
        {
            if (!TryExportParasolidWithExtensionSaveAs(part, path, warnings))
            {
                var status = part.CallRaw("SaveAs3", path, 0, 2);
                if (status is bool boolStatus && !boolStatus)
                {
                    warnings.Add("SolidWorks SaveAs3 returned false while exporting Parasolid.");
                }
            }

            VerifyFileExists(path, "Parasolid export");
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Failed to export Parasolid '{path}': {ex.Message}", ex);
        }
    }

    private static bool TryExportParasolidWithExtensionSaveAs(ComObject part, string path, List<string> warnings)
    {
        return TrySaveWithExtensionSaveAs(part, path, "Parasolid export", warnings);
    }

    private static bool TrySaveWithExtensionSaveAs(ComObject model, string path, string label, List<string> warnings)
    {
        try
        {
            int errors = 0;
            int exportWarnings = 0;
            object?[] args = { path, 0, 1, ComObject.NullDispatch, errors, exportWarnings };
            var status = model.GetObject("Extension").CallRaw("SaveAs", args);
            errors = Convert.ToInt32(args[4]);
            exportWarnings = Convert.ToInt32(args[5]);

            if (status is bool boolStatus && !boolStatus)
            {
                warnings.Add($"SolidWorks Extension.SaveAs returned false for {label}. errors={errors}, warnings={exportWarnings}");
            }
            else if (exportWarnings != 0)
            {
                warnings.Add($"SolidWorks reported {label} SaveAs warnings: {exportWarnings}");
            }

            return true;
        }
        catch (Exception ex)
        {
            warnings.Add($"SolidWorks Extension.SaveAs failed for {label}; retrying with SaveAs3: {ex.Message}");
            return false;
        }
    }

    private static void VerifyFileExists(string path, string label)
    {
        if (!File.Exists(path))
        {
            throw new IOException($"SolidWorks reported completion for {label}, but no file exists at '{path}'.");
        }
    }

    private static string GetProjectRoot(string solidWorksOutputDirectory)
    {
        var outputDirectory = Path.GetFullPath(solidWorksOutputDirectory);
        var directoryInfo = new DirectoryInfo(outputDirectory);
        if (directoryInfo.Name.Equals("CAD files", StringComparison.OrdinalIgnoreCase) && directoryInfo.Parent is not null)
        {
            return directoryInfo.Parent.FullName;
        }

        return outputDirectory;
    }
}

public sealed record CadOutputPaths(
    string OutputDirectory,
    string RotorPart,
    string? BladePart,
    string? Assembly,
    string Parasolid,
    string Stl,
    string? SinglePart,
    string PrinterDirectory,
    string? PrinterPart,
    string? PrinterStl);
