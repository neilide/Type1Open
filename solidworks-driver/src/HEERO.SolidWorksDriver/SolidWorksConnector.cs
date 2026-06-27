namespace HEERO.SolidWorksDriver;

public sealed class SolidWorksConnector
{
    private SolidWorksConnector(ComObject application)
    {
        Application = application;
    }

    public ComObject Application { get; }

    public static SolidWorksConnector Connect(bool visible)
    {
        var type = Type.GetTypeFromProgID("SldWorks.Application");
        if (type is null)
        {
            throw new InvalidOperationException("SolidWorks COM application is not registered on this machine.");
        }

        var application = Activator.CreateInstance(type);
        if (application is null)
        {
            throw new InvalidOperationException("Unable to launch or attach to SolidWorks.");
        }

        var solidWorks = ComObject.Wrap(application, "SldWorks.Application");
        solidWorks.Set("Visible", visible);
        return new SolidWorksConnector(solidWorks);
    }

    public ComObject CreatePart()
    {
        return Application.CallObject("NewPart");
    }

    public ComObject CreateAssembly()
    {
        return Application.CallObject("NewAssembly");
    }

    public void CloseAllDocuments()
    {
        Application.CallRaw("CloseAllDocuments", true);
    }

    public ComObject OpenPart(string path)
    {
        return OpenDocument(path, 1);
    }

    public ComObject OpenDocument(string path)
    {
        var extension = Path.GetExtension(path);
        var documentType = extension.Equals(".sldasm", StringComparison.OrdinalIgnoreCase)
            ? 2
            : 1;
        return OpenDocument(path, documentType);
    }

    private ComObject OpenDocument(string path, int documentType)
    {
        const int swDocPart = 1;
        const int swOpenDocOptionsSilent = 1;
        object?[] args = { path, documentType, swOpenDocOptionsSilent, "", 0, 0 };
        var opened = Application.CallRawWithRefs("OpenDoc6", args, 4, 5);
        if (opened is not null)
        {
            return ComObject.Wrap(opened, "OpenDoc6");
        }

        if (documentType == swDocPart)
        {
            object?[] importArgs = { path, "r", ComObject.NullDispatch, 0 };
            var imported = Application.CallRawWithRefs("LoadFile4", importArgs, 3);
            if (imported is not null)
            {
                return ComObject.Wrap(imported, "LoadFile4");
            }
        }

        try
        {
            return Application.GetObject("ActiveDoc");
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"SolidWorks could not open document '{path}'. OpenDoc6 errors={args[4]}, warnings={args[5]}; active document lookup failed: {ex.Message}", ex);
        }
    }

    public ComObject CreateTransform(double[] data)
    {
        ComObject mathUtility;
        try
        {
            mathUtility = Application.GetObject("GetMathUtility");
        }
        catch
        {
            mathUtility = Application.CallObject("GetMathUtility");
        }

        return mathUtility.CallObject("CreateTransform", data);
    }

    public string GetRevisionNumber()
    {
        return Application.Call<string>("RevisionNumber") ?? "unknown";
    }
}
