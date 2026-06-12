namespace HEERO.SolidWorksDriver;

internal readonly record struct Point3(double X, double Y, double Z)
{
    public static Point3 operator +(Point3 left, Point3 right) => new(left.X + right.X, left.Y + right.Y, left.Z + right.Z);

    public static Point3 operator -(Point3 left, Point3 right) => new(left.X - right.X, left.Y - right.Y, left.Z - right.Z);

    public static Point3 operator *(Point3 point, double scale) => new(point.X * scale, point.Y * scale, point.Z * scale);
}

internal static class CadMath
{
    public static double MmToMeters(double value) => value / 1000.0;

    public static double DegreesToRadians(double value) => value * Math.PI / 180.0;

    public static double Lerp(double start, double end, double amount) => start + (end - start) * amount;
}
