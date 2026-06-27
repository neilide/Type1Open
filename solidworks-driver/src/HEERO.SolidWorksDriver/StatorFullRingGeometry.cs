using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

/// <summary>
/// Full annular stator lamination geometry for all stator slots (36-slot cassette motor).
/// Sketch plane: Front (X tangential, Y radial from machine center). Extrude is axial (lamination thickness).
/// </summary>
public sealed class StatorFullRingGeometry
{
    private StatorFullRingGeometry(
        MotorSectionParameters source,
        double laminationSheetThicknessMm,
        double slotPitchRad,
        double slotBodyWidthMm,
        double stemHalfAngleRad,
        double shoeHalfAngleRad,
        double slotHalfAngleAtYokeRad,
        double shoeBottomRadiusMm,
        double windingTangentialWidthMm,
        double windingRadialDepthMm,
        IReadOnlyList<StatorSlotCoilProfileCircle> coilProfileCircles)
    {
        Source = source;
        LaminationSheetThicknessMm = laminationSheetThicknessMm;
        SlotPitchRad = slotPitchRad;
        SlotBodyWidthMm = slotBodyWidthMm;
        StemHalfAngleRad = stemHalfAngleRad;
        ShoeHalfAngleRad = shoeHalfAngleRad;
        SlotHalfAngleAtYokeRad = slotHalfAngleAtYokeRad;
        ShoeBottomRadiusMm = shoeBottomRadiusMm;
        WindingTangentialWidthMm = windingTangentialWidthMm;
        WindingRadialDepthMm = windingRadialDepthMm;
        CoilProfileCircles = coilProfileCircles;
    }

    public MotorSectionParameters Source { get; }

    public int SlotCount => Source.StatorSlotCount;

    public double LaminationSheetThicknessMm { get; }

    public double SlotPitchRad { get; }

    public double SlotBodyWidthMm { get; }

    public double StemHalfAngleRad { get; }

    public double ShoeHalfAngleRad { get; }

    public double SlotHalfAngleAtYokeRad { get; }

    public double ShoeBottomRadiusMm { get; }

    public double WindingTangentialWidthMm { get; }

    public double WindingRadialDepthMm { get; }

    public IReadOnlyList<StatorSlotCoilProfileCircle> CoilProfileCircles { get; }

    public IReadOnlyList<StatorSlotCutSegment> GetSlotCutSegments(int slotIndex)
    {
        var section = Source;
        var centerRad = slotIndex * SlotPitchRad;
        var bodyHalfRad = SlotHalfAngleAtYokeRad;
        var yokeOuterMm = section.StatorYokeOuterRadiusMm;
        var shoeBottomMm = ShoeBottomRadiusMm;

        var leftBodyRad = centerRad - bodyHalfRad;
        var rightBodyRad = centerRad + bodyHalfRad;

        return new List<StatorSlotCutSegment>
        {
            StatorSlotCutSegment.Radial(leftBodyRad, yokeOuterMm, shoeBottomMm),
            StatorSlotCutSegment.Arc(leftBodyRad, rightBodyRad, shoeBottomMm),
            StatorSlotCutSegment.Radial(rightBodyRad, shoeBottomMm, yokeOuterMm),
            StatorSlotCutSegment.Arc(rightBodyRad, leftBodyRad, yokeOuterMm),
        };
    }

    /// <summary>
    /// Tessellated closed slot profile for SolidWorks sketch creation.
    /// </summary>
    public IReadOnlyList<(double AngleRad, double RadiusMm)> GetSlotCutProfilePointsMm(int slotIndex, int arcSegments = 8)
    {
        var points = new List<(double AngleRad, double RadiusMm)>();
        foreach (var segment in GetSlotCutSegments(slotIndex))
        {
            switch (segment.Kind)
            {
                case StatorSlotCutSegmentKind.RadialLine:
                    AppendPoint(points, segment.StartAngleRad, segment.StartRadiusMm);
                    AppendPoint(points, segment.StartAngleRad, segment.EndRadiusMm);
                    break;
                case StatorSlotCutSegmentKind.ConcentricArc:
                    var deltaRad = NormalizeAngleDelta(segment.EndAngleRad - segment.StartAngleRad);
                    for (var index = 0; index <= arcSegments; index++)
                    {
                        var angleRad = segment.StartAngleRad + deltaRad * index / arcSegments;
                        AppendPoint(points, angleRad, segment.StartRadiusMm);
                    }

                    break;
            }
        }

        return points;
    }

    private static void AppendPoint(List<(double AngleRad, double RadiusMm)> points, double angleRad, double radiusMm)
    {
        if (points.Count > 0)
        {
            var last = points[^1];
            if (Math.Abs(last.AngleRad - angleRad) < 1e-9 && Math.Abs(last.RadiusMm - radiusMm) < 1e-6)
            {
                return;
            }
        }

        points.Add((angleRad, radiusMm));
    }

    private static double NormalizeAngleDelta(double deltaRad)
    {
        while (deltaRad <= -Math.PI)
        {
            deltaRad += 2.0 * Math.PI;
        }

        while (deltaRad > Math.PI)
        {
            deltaRad -= 2.0 * Math.PI;
        }

        return deltaRad;
    }

    public double GetSlotCenterAngleDeg(int slotIndex) => slotIndex * SlotPitchRad * 180.0 / Math.PI;

    public IReadOnlyList<StatorSlotCoilProfileCircle> GetSeedSlotCoilProfileCircles()
        => CoilProfileCircles.Where(circle => circle.SlotNumber == 1).ToList();

    public static StatorFullRingGeometry FromMotorSection(MotorSectionParameters section, List<string> warnings)
    {
        var slotCount = section.StatorSlotCount >= 3 ? section.StatorSlotCount : 36;
        var slotPitchRad = 2.0 * Math.PI / slotCount;
        var slotPitchMm = 2.0 * Math.PI * section.StatorYokeOuterRadiusMm / slotCount;
        var slotBodyWidthMm = slotPitchMm - section.StatorToothStemWidthMm;
        if (slotBodyWidthMm <= 0.0)
        {
            warnings.Add("Stator slot body width is non-positive; using 1 mm placeholder for lamination slot cutout math.");
            slotBodyWidthMm = 1.0;
        }

        var yokeOuterMm = section.StatorYokeOuterRadiusMm;
        var outerMm = section.StatorOuterRadiusMm;
        var shoeBottomMm = outerMm - section.StatorToothShoeDepthMm;
        var stemHalfAngleRad = Math.Atan2(section.StatorToothStemWidthMm / 2.0, yokeOuterMm);
        var shoeHalfAngleRad = Math.Atan2(section.StatorToothShoeWidthMm / 2.0, outerMm);
        var slotHalfAngleAtYokeRad = Math.Atan2(slotBodyWidthMm / 2.0, yokeOuterMm);

        var windingTangentialWidthMm = Math.Max(
            1.0,
            slotBodyWidthMm
                - 2.0 * section.SlotLinerThicknessMm
                - 2.0 * section.WindingPackClearanceMm);
        var windingRadialDepthMm = Math.Max(
            1.0,
            shoeBottomMm
                - yokeOuterMm
                - section.SlotWedgeDepthMm
                - section.WindingPackClearanceMm);
        var windingMidRadiusMm = (section.WindingInnerRadiusMm + section.WindingOuterRadiusMm) / 2.0;
        var layerOffsetMm = windingRadialDepthMm / 4.0;
        var coilCircleRadiusMm = Math.Max(
            1.0,
            Math.Min(windingTangentialWidthMm, windingRadialDepthMm) / 2.0 * 0.88);

        var coilProfiles = new List<StatorSlotCoilProfileCircle>();
        for (var slotIndex = 0; slotIndex < slotCount; slotIndex++)
        {
            var slotCenterRad = slotIndex * slotPitchRad;
            var topRadiusMm = windingMidRadiusMm + layerOffsetMm;
            var bottomRadiusMm = windingMidRadiusMm - layerOffsetMm;
            coilProfiles.Add(new StatorSlotCoilProfileCircle(
                slotIndex + 1,
                slotCenterRad,
                topRadiusMm,
                coilCircleRadiusMm,
                "top"));
            coilProfiles.Add(new StatorSlotCoilProfileCircle(
                slotIndex + 1,
                slotCenterRad,
                bottomRadiusMm,
                coilCircleRadiusMm,
                "bottom"));
        }

        var sheetThicknessMm = section.LaminationSheetThicknessMm > 0.0
            ? section.LaminationSheetThicknessMm
            : section.LaminationWitnessGrooveDepthMm;

        return new StatorFullRingGeometry(
            section,
            sheetThicknessMm,
            slotPitchRad,
            slotBodyWidthMm,
            stemHalfAngleRad,
            shoeHalfAngleRad,
            slotHalfAngleAtYokeRad,
            shoeBottomMm,
            windingTangentialWidthMm,
            windingRadialDepthMm,
            coilProfiles);
    }

    /// <summary>
    /// Outer iron boundary only: yoke/teeth/slot mouths (closed CCW). Inner bore is a separate sketch circle.
    /// </summary>
    public List<(double X, double Y)> BuildOuterIronOutlinePointsMm()
    {
        var section = Source;
        var yokeOuterMm = section.StatorYokeOuterRadiusMm;
        var outerRadiusMm = section.StatorOuterRadiusMm;
        var slotCount = SlotCount;
        var points = new List<(double X, double Y)>();

        for (var toothIndex = 0; toothIndex < slotCount; toothIndex++)
        {
            var toothCenterRad = (toothIndex + 0.5) * SlotPitchRad;
            var stemRightRad = toothCenterRad + StemHalfAngleRad;
            var stemLeftRad = toothCenterRad - StemHalfAngleRad;
            var shoeRightRad = toothCenterRad + ShoeHalfAngleRad;
            var shoeLeftRad = toothCenterRad - ShoeHalfAngleRad;
            var nextSlotIndex = (toothIndex + 1) % slotCount;
            var slotLeftRad = nextSlotIndex * SlotPitchRad - SlotHalfAngleAtYokeRad;
            var slotRightRad = nextSlotIndex * SlotPitchRad + SlotHalfAngleAtYokeRad;

            AddPolar(points, stemRightRad, yokeOuterMm);
            AddPolar(points, stemRightRad, ShoeBottomRadiusMm);
            AddPolar(points, shoeRightRad, ShoeBottomRadiusMm);
            AddPolar(points, shoeRightRad, outerRadiusMm);
            AddPolar(points, shoeLeftRad, outerRadiusMm);
            AddPolar(points, shoeLeftRad, ShoeBottomRadiusMm);
            AddPolar(points, stemLeftRad, ShoeBottomRadiusMm);
            AddPolar(points, stemLeftRad, yokeOuterMm);

            AddPolar(points, slotRightRad, yokeOuterMm);
            AddPolar(points, slotRightRad, ShoeBottomRadiusMm);
            AddPolar(points, slotLeftRad, ShoeBottomRadiusMm);
            AddPolar(points, slotLeftRad, yokeOuterMm);
        }

        return points;
    }

    /// <summary>
    /// Legacy combined path; prefer outer outline + inner bore circle for SolidWorks.
    /// </summary>
    public List<(double X, double Y)> BuildClosedLaminationOutlinePointsMm()
    {
        return BuildOuterIronOutlinePointsMm();
    }

    private static void AddPolar(List<(double X, double Y)> points, double angleRad, double radiusMm)
    {
        points.Add((PolarX(angleRad, radiusMm), PolarY(angleRad, radiusMm)));
    }

    public static double PolarX(double angleRad, double radiusMm) => radiusMm * Math.Sin(angleRad);

    public static double PolarY(double angleRad, double radiusMm) => radiusMm * Math.Cos(angleRad);
}

public sealed record StatorSlotCoilProfileCircle(
    int SlotNumber,
    double CenterAngleRad,
    double CenterRadiusMm,
    double RadiusMm,
    string Layer);

public enum StatorSlotCutSegmentKind
{
    RadialLine,
    ConcentricArc
}

public sealed record StatorSlotCutSegment(
    StatorSlotCutSegmentKind Kind,
    double StartAngleRad,
    double EndAngleRad,
    double StartRadiusMm,
    double EndRadiusMm)
{
    public static StatorSlotCutSegment Radial(double angleRad, double startRadiusMm, double endRadiusMm)
        => new(StatorSlotCutSegmentKind.RadialLine, angleRad, angleRad, startRadiusMm, endRadiusMm);

    public static StatorSlotCutSegment Arc(double startAngleRad, double endAngleRad, double radiusMm)
        => new(StatorSlotCutSegmentKind.ConcentricArc, startAngleRad, endAngleRad, radiusMm, radiusMm);
}
