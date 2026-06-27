using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class KernelGeometryReleaseBuilder
{
    private readonly SolidWorksConnector _connector;
    private readonly ParasolidExporter _exporter;

    public KernelGeometryReleaseBuilder(SolidWorksConnector connector, ParasolidExporter exporter)
    {
        _connector = connector;
        _exporter = exporter;
    }

    public KernelGeometryReleaseOutputs Build(
        BuildRequest request,
        CadOutputPaths outputPaths,
        List<string> warnings)
    {
        var kernelResultPath = request.CadConstruction.KernelBuildResultPath
            ?? throw new InvalidOperationException("cad_construction.kernel_build_result_path is required for kernel_geometry_release.");
        var kernelResult = KernelBuildResultReader.Read(kernelResultPath);
        warnings.AddRange(kernelResult.Warnings);

        var stepPath = Path.GetFullPath(kernelResult.Step!);
        var importedPart = _connector.OpenDocument(stepPath);

        var nativePartPath = outputPaths.RotorPart;
        if (string.IsNullOrWhiteSpace(nativePartPath))
        {
            throw new InvalidOperationException("Kernel geometry release output path could not be resolved.");
        }

        if (request.SolidWorks.SaveNative)
        {
            _exporter.SaveModel(importedPart, nativePartPath, warnings, "kernel geometry release native part");
        }

        string? parasolidPath = null;
        if (request.SolidWorks.ExportParasolid)
        {
            _exporter.ExportParasolidModel(importedPart, outputPaths.Parasolid, warnings);
            parasolidPath = outputPaths.Parasolid;
        }

        string? stlPath = null;
        if (outputPaths.Stl is not null)
        {
            stlPath = _exporter.TryExportStlModel(importedPart, outputPaths.Stl, warnings);
        }

        var kernelMetrics = KernelBuildResultReader.TryReadMetrics(kernelResult.Metrics);
        return new KernelGeometryReleaseOutputs(
            nativePartPath,
            parasolidPath,
            stlPath,
            kernelResult,
            kernelMetrics);
    }
}
