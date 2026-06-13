using System.Reflection;
using System.Runtime.ExceptionServices;
using System.Runtime.InteropServices;

namespace HEERO.SolidWorksDriver;

public sealed class ComObject
{
    public static readonly DispatchWrapper NullDispatch = new(null);

    private readonly object _target;
    private readonly Type _type;

    private ComObject(object target)
    {
        _target = target;
        _type = target.GetType();
    }

    public object Raw => _target;

    public static ComObject Wrap(object? target, string memberName)
    {
        if (target is null)
        {
            throw new InvalidOperationException($"SolidWorks COM member '{memberName}' returned null.");
        }

        return new ComObject(target);
    }

    public object? CallRaw(string memberName, params object?[] args)
    {
        return Invoke(memberName, BindingFlags.InvokeMethod, args, null);
    }

    public object? CallRawWithRefs(string memberName, object?[] args, params int[] refArgIndices)
    {
        var modifier = new ParameterModifier(args.Length);
        foreach (var index in refArgIndices)
        {
            modifier[index] = true;
        }

        return Invoke(memberName, BindingFlags.InvokeMethod, args, new[] { modifier });
    }

    public T? Call<T>(string memberName, params object?[] args)
    {
        var value = CallRaw(memberName, args);
        if (value is null)
        {
            return default;
        }

        if (value is T typedValue)
        {
            return typedValue;
        }

        return (T)Convert.ChangeType(value, typeof(T));
    }

    public ComObject CallObject(string memberName, params object?[] args)
    {
        return Wrap(CallRaw(memberName, args), memberName);
    }

    public object? GetRaw(string propertyName)
    {
        return Invoke(propertyName, BindingFlags.GetProperty, Array.Empty<object?>(), null);
    }

    public ComObject GetObject(string propertyName)
    {
        return Wrap(GetRaw(propertyName), propertyName);
    }

    public void Set(string propertyName, object? value)
    {
        Invoke(propertyName, BindingFlags.SetProperty, new[] { value }, null);
    }

    public void SetReference(string propertyName, object? value)
    {
        Invoke(propertyName, BindingFlags.PutRefDispProperty, new[] { value }, null);
    }

    private object? Invoke(string memberName, BindingFlags flags, object?[] args, ParameterModifier[]? modifiers)
    {
        try
        {
            return _type.InvokeMember(memberName, flags, null, _target, args, modifiers, null, null);
        }
        catch (TargetInvocationException ex) when (ex.InnerException is not null)
        {
            ExceptionDispatchInfo.Capture(ex.InnerException).Throw();
            throw;
        }
    }
}
