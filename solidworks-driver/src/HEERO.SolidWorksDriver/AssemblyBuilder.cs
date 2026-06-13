using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class AssemblyBuilder
{
    private readonly SolidWorksConnector _connector;

    public AssemblyBuilder(SolidWorksConnector connector)
    {
        _connector = connector;
    }

    public void Build(ComObject assembly, BuildRequest request, string rotorPartPath, string bladePartPath, List<string> warnings)
    {
        TryEnsurePartLoaded(rotorPartPath, warnings, "rotor");
        TryEnsurePartLoaded(bladePartPath, warnings, "blade");

        var stageId = request.Rotor.StageIndex.ToString("00");
        AddComponent(assembly, rotorPartPath, 0.0, warnings, $"COMP_STAGE_{stageId}_ROTOR");

        for (var index = 0; index < request.Rotor.BladeCount; index++)
        {
            var angle = 2.0 * Math.PI * index / request.Rotor.BladeCount;
            AddComponent(assembly, bladePartPath, angle, warnings, $"COMP_STAGE_{stageId}_ROTOR_BLADE_{index + 1:000}");
        }

        try
        {
            assembly.CallRaw("ForceRebuild3", false);
        }
        catch
        {
            assembly.CallRaw("EditRebuild3");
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
            warnings.Add($"Assembly builder could not silently reopen {label} part; using active SolidWorks session copy if available: {ex.Message}");
        }
    }

    private void AddComponent(ComObject assembly, string partPath, double rotationRadians, List<string> warnings, string label)
    {
        var component = InsertComponent(assembly, partPath, label);
        TryNameComponent(component, label, warnings);
        var transform = _connector.CreateTransform(BuildRotationZTransform(rotationRadians));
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
                warnings.Add($"Assembly could not rotate {label} component: {ex.Message}");
            }
        }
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
                warnings.Add($"Assembly could not assign deterministic component name '{label}': {ex.Message}");
            }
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

    private static double[] BuildRotationZTransform(double angle)
    {
        var cos = Math.Cos(angle);
        var sin = Math.Sin(angle);

        return new[]
        {
            cos, -sin, 0.0,
            sin, cos, 0.0,
            0.0, 0.0, 1.0,
            0.0, 0.0, 0.0,
            1.0,
            0.0, 0.0, 0.0
        };
    }
}
