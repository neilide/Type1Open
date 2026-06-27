using HEERO.SolidWorksDriver;

var partPath = args.Length > 0
    ? Path.GetFullPath(args[0])
    : throw new InvalidOperationException("Usage: InspectPart <path-to-SLDPRT>");

if (!File.Exists(partPath))
{
    throw new FileNotFoundException("Part file was not found.", partPath);
}

var connector = SolidWorksConnector.Connect(visible: false);
var part = connector.OpenPart(partPath);

Console.WriteLine($"Opened: {part.Call<string>("GetTitle")}");
Console.WriteLine($"Path: {part.Call<string>("GetPathName")}");

var feature = part.CallObject("FirstFeature");
var index = 0;
while (true)
{
    if (feature.Raw is null)
    {
        break;
    }

    var name = feature.Call<string>("Name") ?? "(unnamed)";
    var typeName = feature.Call<string>("GetTypeName2") ?? "(unknown)";
    Console.WriteLine($"{index,3}: {name} [{typeName}]");

    if (typeName is "ProfileFeature")
    {
        TryDumpSketchSummary(part, feature, name);
    }
    else if (typeName is "CirPattern")
    {
        TryDumpCircularPattern(feature, name);
    }

    index++;
    var next = feature.CallRaw("GetNextFeature");
    if (next is null)
    {
        break;
    }

    feature = ComObject.Wrap(next, "GetNextFeature");
}

Console.WriteLine($"Feature count: {index}");

try
{
    var extension = part.GetObject("Extension");
    var massProperty = extension.CallObject("CreateMassProperty");
    massProperty.Set("UseSystemUnits", false);
    var massKg = massProperty.GetRaw("Mass");
    Console.WriteLine($"Mass: {massKg}");
}
catch (Exception ex)
{
    Console.WriteLine($"Mass read skipped: {ex.Message}");
}

connector.CloseAllDocuments();

static void TryDumpSketchSummary(ComObject part, ComObject sketchFeature, string sketchName)
{
    try
    {
        part.CallRaw("ClearSelection2", true);
        var extension = part.GetObject("Extension");
        var selected = extension.Call<bool>(
            "SelectByID2",
            sketchName,
            "SKETCH",
            0.0,
            0.0,
            0.0,
            false,
            0,
            ComObject.NullDispatch,
            0);
        if (!selected)
        {
            Console.WriteLine($"       sketch summary: could not select '{sketchName}'");
            return;
        }

        var sketch = sketchFeature.GetObject("GetSpecificFeature2");
        var segmentCount = sketch.Call<int>("GetSketchSegmentCount");
        Console.WriteLine($"       sketch summary: segments={segmentCount}");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"       sketch summary skipped: {ex.Message}");
    }
}

static void TryDumpCircularPattern(ComObject patternFeature, string patternName)
{
    try
    {
        var definition = patternFeature.GetObject("GetDefinition");
        definition.CallRaw("AccessSelections", patternFeature.Raw, ComObject.NullDispatch, ComObject.NullDispatch, 0, ComObject.NullDispatch);
        var instanceCount = definition.GetRaw("TotalInstances");
        var spacing = definition.GetRaw("Spacing");
        Console.WriteLine($"       circular pattern: instances={instanceCount}, spacing={spacing}");
        definition.CallRaw("ReleaseSelectionAccess");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"       circular pattern summary skipped: {ex.Message}");
    }
}
