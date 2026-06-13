using System.Diagnostics;
using System.Text.Json;
using HEERO.SolidWorksDriver;
using HEERO.SolidWorksDriver.Models;

var jsonOptions = new JsonSerializerOptions
{
    PropertyNameCaseInsensitive = true,
    WriteIndented = true
};

if (args.Length > 0 && args[0] == "--probe")
{
    try
    {
        var connector = SolidWorksConnector.Connect(visible: true);
        var revision = connector.GetRevisionNumber();
        connector.CreatePart();
        Console.WriteLine($"SolidWorks connection OK. Revision: {revision}. New part document created.");
    }
    catch (Exception ex)
    {
        Console.Error.WriteLine(ex);
        Environment.ExitCode = 1;
    }

    return;
}

var requestPath = args.Length > 0
    ? Path.GetFullPath(args[0])
    : Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "..", "examples", "single_rotor_example.json"));

var resultPath = Path.Combine(Path.GetDirectoryName(requestPath) ?? Directory.GetCurrentDirectory(), "build_result.json");
var result = new BuildResult();
var totalStopwatch = Stopwatch.StartNew();
var phaseTimings = new List<CadBuildPhaseTiming>();
BuildRequest? request = null;

try
{
    if (!File.Exists(requestPath))
    {
        throw new FileNotFoundException("Build request file was not found.", requestPath);
    }

    var requestJson = await MeasurePhaseAsync("Read build request", () => File.ReadAllTextAsync(requestPath), phaseTimings);
    request = MeasurePhase(
        "Parse build request",
        () => JsonSerializer.Deserialize<BuildRequest>(requestJson, jsonOptions)
            ?? throw new InvalidOperationException("Build request JSON could not be parsed."),
        phaseTimings);

    DerivedRotorParameters? derived = null;
    List<string> validationErrors = new();
    List<string> validationWarnings = new();
    var isValid = MeasurePhase(
        "Validate request",
        () => RequestValidator.TryValidate(request, out derived, out validationErrors, out validationWarnings),
        phaseTimings);
    if (!isValid)
    {
        result.Success = false;
        result.Errors.AddRange(validationErrors);
        result.Warnings.AddRange(validationWarnings);
        TryWriteCadLearningNote(request, result, phaseTimings, totalStopwatch.Elapsed, resultPath);
        await WriteResultAsync(resultPath, result, jsonOptions);
        Console.Error.WriteLine("Build request validation failed.");
        Environment.ExitCode = 2;
        return;
    }

    result.Warnings.AddRange(validationWarnings);

    var connector = MeasurePhase(
        "Connect to SolidWorks",
        () => SolidWorksConnector.Connect(request.SolidWorks.Visible),
        phaseTimings);
    var exporter = new ParasolidExporter();
    var outputPaths = MeasurePhase("Resolve output paths", () => exporter.GetOutputPaths(request), phaseTimings);
    var isIntegratedBlisk = request.CadConstruction.Mode == "integrated_blisk";

    var rotorPart = MeasurePhase("Create rotor part document", connector.CreatePart, phaseTimings);
    var rotorBuilder = new RotorBuilder(connector);
    ComObject exportModel;
    var fullScaleExportsAlreadyWritten = false;
    string? printerPartPath = null;
    string? printerStlPath = null;
    if (isIntegratedBlisk)
    {
        MeasureActionPhase("Build integrated blisk single part", () => rotorBuilder.Build(rotorPart, request, result.Warnings), phaseTimings);
        MeasureActionPhase("Save full-scale integrated blisk aero part", () => exporter.SaveModel(rotorPart, outputPaths.SinglePart!, result.Warnings, "full-scale integrated blisk aero part"), phaseTimings);
        if (request.SolidWorks.ExportParasolid)
        {
            MeasureActionPhase("Export full-scale integrated blisk Parasolid", () => exporter.ExportParasolidModel(rotorPart, outputPaths.Parasolid, result.Warnings), phaseTimings);
        }
        var stlPath = MeasurePhase("Export full-scale integrated blisk STL", () => exporter.TryExportStlModel(rotorPart, outputPaths.Stl, result.Warnings), phaseTimings);
        fullScaleExportsAlreadyWritten = true;

        var printerPrepPart = MeasurePhase("Create separate 3D printer prep part", () => rotorBuilder.CreatePrinterPrepPart(rotorPart, request, result.Warnings), phaseTimings);
        var printerPart = MeasurePhase("Create 1/10 printer integrated blisk part", () => rotorBuilder.CreateScaledPrinterPart(printerPrepPart, result.Warnings), phaseTimings);
        MeasureActionPhase("Save 1/10 printer integrated blisk part", () => exporter.SaveModel(printerPart, outputPaths.PrinterPart!, result.Warnings, "1/10 printer integrated blisk part"), phaseTimings);
        printerPartPath = outputPaths.PrinterPart;
        printerStlPath = MeasurePhase("Export 1/10 printer integrated blisk STL", () => exporter.TryExportStlModel(printerPart, outputPaths.PrinterStl!, result.Warnings), phaseTimings);
        result.Stl = stlPath;
        exportModel = rotorPart;
    }
    else
    {
        MeasureActionPhase("Build rotor part", () => rotorBuilder.BuildRotorPart(rotorPart, request, result.Warnings), phaseTimings);
        MeasureActionPhase("Save rotor part", () => exporter.SaveModel(rotorPart, outputPaths.RotorPart, result.Warnings, "rotor part"), phaseTimings);

        var bladePart = MeasurePhase("Create blade part document", connector.CreatePart, phaseTimings);
        var bladeBuilder = new BladeBuilder();
        MeasureActionPhase("Build blade part", () => bladeBuilder.BuildBladePart(bladePart, request, result.Warnings), phaseTimings);
        MeasureActionPhase("Save blade part", () => exporter.SaveModel(bladePart, outputPaths.BladePart!, result.Warnings, "blade part"), phaseTimings);

        MeasureActionPhase("Close part documents", connector.CloseAllDocuments, phaseTimings);
        var assembly = MeasurePhase("Create assembly document", connector.CreateAssembly, phaseTimings);
        var assemblyBuilder = new AssemblyBuilder(connector);
        MeasureActionPhase(
            "Build rotor assembly",
            () => assemblyBuilder.Build(assembly, request, outputPaths.RotorPart, outputPaths.BladePart!, result.Warnings),
            phaseTimings);
        MeasureActionPhase("Save rotor assembly", () => exporter.SaveModel(assembly, outputPaths.Assembly!, result.Warnings, "rotor assembly"), phaseTimings);
        exportModel = assembly;
    }

    if (request.SolidWorks.ExportParasolid && !fullScaleExportsAlreadyWritten)
    {
        MeasureActionPhase("Export Parasolid", () => exporter.ExportParasolidModel(exportModel, outputPaths.Parasolid, result.Warnings), phaseTimings);
    }
    var commonStlPath = fullScaleExportsAlreadyWritten
        ? result.Stl
        : MeasurePhase("Export STL", () => exporter.TryExportStlModel(exportModel, outputPaths.Stl, result.Warnings), phaseTimings);

    var justificationWriter = new DesignJustificationWriter();
    var designJustificationPath = MeasurePhase(
        "Write design justification",
        () => justificationWriter.Write(
            request,
            derived ?? RequestValidator.CalculateDerivedParameters(request)),
        phaseTimings);

    var validationReportWriter = new CadValidationReportWriter();
    var cadValidationReportPath = MeasurePhase(
        "Write CAD validation report",
        () => validationReportWriter.Write(
            request,
            derived ?? RequestValidator.CalculateDerivedParameters(request)),
        phaseTimings);

    result.Success = true;
    result.NativePart = isIntegratedBlisk ? outputPaths.SinglePart : outputPaths.Assembly;
    result.RotorPart = outputPaths.RotorPart;
    result.BladePart = outputPaths.BladePart;
    result.Assembly = outputPaths.Assembly;
    result.Parasolid = request.SolidWorks.ExportParasolid ? outputPaths.Parasolid : null;
    result.Stl = commonStlPath;
    result.PrinterPart = printerPartPath;
    result.PrinterStl = printerStlPath;
    result.DesignJustification = designJustificationPath;
    result.CadValidationReport = cadValidationReportPath;
    TryWriteCadLearningNote(request, result, phaseTimings, totalStopwatch.Elapsed, resultPath);

    await WriteResultAsync(resultPath, result, jsonOptions);
    Console.WriteLine($"Build complete. Result written to {resultPath}");
}
catch (Exception ex)
{
    result.Success = false;
    result.Errors.Add(ex.Message);
    TryWriteCadLearningNote(request, result, phaseTimings, totalStopwatch.Elapsed, resultPath);
    await WriteResultAsync(resultPath, result, jsonOptions);
    Console.Error.WriteLine(ex);
    Environment.ExitCode = 1;
}

static T MeasurePhase<T>(string name, Func<T> action, List<CadBuildPhaseTiming> phaseTimings)
{
    var stopwatch = Stopwatch.StartNew();
    try
    {
        return action();
    }
    finally
    {
        stopwatch.Stop();
        phaseTimings.Add(new CadBuildPhaseTiming(name, stopwatch.Elapsed));
    }
}

static void MeasureActionPhase(string name, Action action, List<CadBuildPhaseTiming> phaseTimings)
{
    MeasurePhase(
        name,
        () =>
        {
            action();
            return true;
        },
        phaseTimings);
}

static async Task<T> MeasurePhaseAsync<T>(string name, Func<Task<T>> action, List<CadBuildPhaseTiming> phaseTimings)
{
    var stopwatch = Stopwatch.StartNew();
    try
    {
        return await action();
    }
    finally
    {
        stopwatch.Stop();
        phaseTimings.Add(new CadBuildPhaseTiming(name, stopwatch.Elapsed));
    }
}

static void TryWriteCadLearningNote(
    BuildRequest? request,
    BuildResult result,
    IReadOnlyList<CadBuildPhaseTiming> phaseTimings,
    TimeSpan totalElapsed,
    string resultPath)
{
    if (request is null)
    {
        result.Warnings.Add("CAD learning note was not written because the build request could not be loaded.");
        return;
    }

    try
    {
        var writer = new CadLearningNoteWriter();
        result.CadLearningNotes = writer.Write(request, result, phaseTimings, totalElapsed, resultPath);
    }
    catch (Exception noteException)
    {
        result.Warnings.Add($"CAD learning note could not be written: {noteException.Message}");
    }
}

static Task WriteResultAsync(string path, BuildResult result, JsonSerializerOptions options)
{
    var directory = Path.GetDirectoryName(path);
    if (!string.IsNullOrWhiteSpace(directory))
    {
        Directory.CreateDirectory(directory);
    }

    return File.WriteAllTextAsync(path, JsonSerializer.Serialize(result, options));
}
