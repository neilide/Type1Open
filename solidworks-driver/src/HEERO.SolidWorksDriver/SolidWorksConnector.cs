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

    public void OpenPart(string path)
    {
        const int swDocPart = 1;
        const int swOpenDocOptionsSilent = 1;
        object?[] args = { path, swDocPart, swOpenDocOptionsSilent, "", 0, 0 };
        Application.CallRawWithRefs("OpenDoc6", args, 4, 5);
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
