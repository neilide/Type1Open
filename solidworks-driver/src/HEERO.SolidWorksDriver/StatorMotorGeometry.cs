using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

/// <summary>
/// Spec-driven stator slot, lamination-sheet, and coil geometry derived from motor_section JSON.
/// Coupon axes: X tangential, Y axial (stack), radial depth measured from bore (Z in CAD helpers).
/// </summary>
public sealed class StatorMotorGeometry
{
    private const int MaxLaminationInstances = 48;

    private StatorMotorGeometry(
        MotorSectionParameters source,
        int unitCellToothCount,
        double slotPitchMm,
        double slotBodyWidthMm,
        double couponWidthMm,
        double yokeDepthMm,
        double slotDepthMm,
        double radialOuterMm,
        double stackLengthMm,
        double laminationSheetThicknessMm,
        int laminationStackCount,
        IReadOnlyList<double> toothCenterXMm,
        IReadOnlyList<double> slotCenterXMm,
        IReadOnlyList<StatorSlotCoilGeometry> slotCoils)
    {
        Source = source;
        UnitCellToothCount = unitCellToothCount;
        SlotPitchMm = slotPitchMm;
        SlotBodyWidthMm = slotBodyWidthMm;
        CouponWidthMm = couponWidthMm;
        YokeDepthMm = yokeDepthMm;
        SlotDepthMm = slotDepthMm;
        RadialOuterMm = radialOuterMm;
        StackLengthMm = stackLengthMm;
        LaminationSheetThicknessMm = laminationSheetThicknessMm;
        LaminationStackCount = laminationStackCount;
        ToothCenterXMm = toothCenterXMm;
        SlotCenterXMm = slotCenterXMm;
        SlotCoils = slotCoils;
    }

    public MotorSectionParameters Source { get; }

    public int UnitCellToothCount { get; }

    public int UnitCellSlotCount => UnitCellToothCount - 1;

    public double SlotPitchMm { get; }

    public double SlotBodyWidthMm { get; }

    public double CouponWidthMm { get; }

    public double YokeDepthMm { get; }

    public double SlotDepthMm { get; }

    public double RadialOuterMm { get; }

    public double StackLengthMm { get; }

    public double LaminationSheetThicknessMm { get; }

    public int LaminationStackCount { get; }

    public IReadOnlyList<double> ToothCenterXMm { get; }

    public IReadOnlyList<double> SlotCenterXMm { get; }

    public IReadOnlyList<StatorSlotCoilGeometry> SlotCoils { get; }

    public static StatorMotorGeometry FromMotorSection(MotorSectionParameters section, List<string> warnings)
    {
        var toothCount = section.UnitCellToothCount >= 2 ? section.UnitCellToothCount : 3;
        var slotPitchMm = 2.0 * Math.PI * section.StatorOuterRadiusMm / section.StatorSlotCount;
        var slotBodyWidthMm = slotPitchMm - section.StatorToothStemWidthMm;
        var couponWidthMm = toothCount * section.StatorToothStemWidthMm + (toothCount - 1) * slotBodyWidthMm;
        var yokeDepthMm = section.StatorYokeOuterRadiusMm - section.StatorInnerRadiusMm;
        var slotDepthMm = section.StatorOuterRadiusMm - section.StatorYokeOuterRadiusMm;
        var radialOuterMm = yokeDepthMm + slotDepthMm;
        var sheetThicknessMm = section.LaminationSheetThicknessMm > 0.0
            ? section.LaminationSheetThicknessMm
            : section.LaminationWitnessGrooveDepthMm;

        var stackCount = ResolveLaminationStackCount(section, sheetThicknessMm, warnings);
        var leftEdgeX = -couponWidthMm / 2.0;
        var toothCenters = new List<double>();
        for (var index = 0; index < toothCount; index++)
        {
            var center = leftEdgeX
                + index * (section.StatorToothStemWidthMm + slotBodyWidthMm)
                + section.StatorToothStemWidthMm / 2.0;
            toothCenters.Add(center);
        }

        var slotCenters = new List<double>();
        for (var index = 0; index < toothCount - 1; index++)
        {
            var center = leftEdgeX
                + (index + 1) * section.StatorToothStemWidthMm
                + index * slotBodyWidthMm
                + slotBodyWidthMm / 2.0;
            slotCenters.Add(center);
        }

        var slotLinerRadialTopMm = radialOuterMm - section.StatorToothShoeDepthMm;
        var windingRadialDepthMm = slotLinerRadialTopMm
            - yokeDepthMm
            - section.SlotWedgeDepthMm
            - section.WindingPackClearanceMm;
        var windingRadialCenterMm = yokeDepthMm + section.WindingPackClearanceMm + windingRadialDepthMm / 2.0;
        var windingWidthMm = slotBodyWidthMm
            - 2.0 * section.SlotLinerThicknessMm
            - 2.0 * section.WindingPackClearanceMm;
        var windingAxialLengthMm = section.ActiveStackLengthMm * 0.92;

        var slotCoils = slotCenters
            .Select(slotCenter => new StatorSlotCoilGeometry(
                slotCenter,
                windingWidthMm,
                windingAxialLengthMm,
                windingRadialCenterMm - windingRadialDepthMm / 2.0,
                windingRadialCenterMm + windingRadialDepthMm / 2.0))
            .ToList();

        return new StatorMotorGeometry(
            section,
            toothCount,
            slotPitchMm,
            slotBodyWidthMm,
            couponWidthMm,
            yokeDepthMm,
            slotDepthMm,
            radialOuterMm,
            section.ActiveStackLengthMm,
            sheetThicknessMm,
            stackCount,
            toothCenters,
            slotCenters,
            slotCoils);
    }

    public List<(double X, double Radial)> BuildLaminationOutlinePoints()
    {
        var section = Source;
        var halfWidth = CouponWidthMm / 2.0;
        var shoeTopMm = RadialOuterMm;
        var shoeBottomMm = RadialOuterMm - section.StatorToothShoeDepthMm;
        var points = new List<(double X, double Radial)>
        {
            (-halfWidth, 0.0),
            (halfWidth, 0.0),
            (halfWidth, YokeDepthMm),
        };

        var rightMarginStem = ToothCenterXMm[^1] + section.StatorToothStemWidthMm / 2.0;
        if (rightMarginStem < halfWidth)
        {
            points.Add((rightMarginStem, YokeDepthMm));
        }

        for (var index = ToothCenterXMm.Count - 1; index >= 0; index--)
        {
            AppendToothProfilePoints(
                points,
                ToothCenterXMm[index],
                section.StatorToothStemWidthMm,
                section.StatorToothShoeWidthMm,
                YokeDepthMm,
                shoeBottomMm,
                shoeTopMm);

            if (index > 0)
            {
                var nextStemRight = ToothCenterXMm[index - 1] + section.StatorToothStemWidthMm / 2.0;
                points.Add((nextStemRight, YokeDepthMm));
            }
        }

        var leftMarginStem = ToothCenterXMm[0] - section.StatorToothStemWidthMm / 2.0;
        if (leftMarginStem > -halfWidth)
        {
            points.Add((leftMarginStem, YokeDepthMm));
        }

        points.Add((-halfWidth, YokeDepthMm));
        return points;
    }

    public List<(double X, double Radial)> BuildSlotCutoutRectangles()
    {
        var section = Source;
        var shoeBottomMm = RadialOuterMm - section.StatorToothShoeDepthMm;
        var cutouts = new List<(double X, double Radial)>();
        foreach (var slotCenter in SlotCenterXMm)
        {
            var halfWidth = SlotBodyWidthMm / 2.0;
            cutouts.Add((slotCenter - halfWidth, YokeDepthMm));
            cutouts.Add((slotCenter + halfWidth, YokeDepthMm));
            cutouts.Add((slotCenter + halfWidth, shoeBottomMm));
            cutouts.Add((slotCenter - halfWidth, shoeBottomMm));
        }

        return cutouts;
    }

    public double ResolveLaminationAxialCenterMm(int sheetIndex)
    {
        if (LaminationStackCount <= 1)
        {
            return 0.0;
        }

        var spacingMm = StackLengthMm / LaminationStackCount;
        return -StackLengthMm / 2.0 + spacingMm * (sheetIndex + 0.5);
    }

    private static int ResolveLaminationStackCount(
        MotorSectionParameters section,
        double sheetThicknessMm,
        List<string> warnings)
    {
        if (section.LaminationStackCount > 0)
        {
            var requested = Math.Min(section.LaminationStackCount, MaxLaminationInstances);
            if (requested < section.LaminationStackCount)
            {
                warnings.Add($"motor_section.lamination_stack_count capped at {MaxLaminationInstances} assembly instances for SolidWorks performance.");
            }

            return requested;
        }

        var fullStackEstimate = (int)Math.Round(section.ActiveStackLengthMm / sheetThicknessMm);
        if (fullStackEstimate > MaxLaminationInstances)
        {
            warnings.Add(
                $"Lamination assembly uses {MaxLaminationInstances} evenly spaced sheet instances across {section.ActiveStackLengthMm:0.###} mm; " +
                $"full {fullStackEstimate}-sheet stack omitted for SolidWorks performance.");
            return MaxLaminationInstances;
        }

        if (fullStackEstimate < 2)
        {
            return Math.Max(2, section.LaminationWitnessGrooveCount > 0 ? section.LaminationWitnessGrooveCount : 2);
        }

        return fullStackEstimate;
    }

    private static void AppendToothProfilePoints(
        List<(double X, double Radial)> points,
        double toothCenter,
        double stemWidthMm,
        double shoeWidthMm,
        double yokeDepthMm,
        double shoeBottomMm,
        double shoeTopMm)
    {
        var stemRight = toothCenter + stemWidthMm / 2.0;
        var stemLeft = toothCenter - stemWidthMm / 2.0;
        var shoeRight = toothCenter + shoeWidthMm / 2.0;
        var shoeLeft = toothCenter - shoeWidthMm / 2.0;

        points.Add((stemRight, yokeDepthMm));
        points.Add((stemRight, shoeBottomMm));
        points.Add((shoeRight, shoeBottomMm));
        points.Add((shoeRight, shoeTopMm));
        points.Add((shoeLeft, shoeTopMm));
        points.Add((shoeLeft, shoeBottomMm));
        points.Add((stemLeft, shoeBottomMm));
        points.Add((stemLeft, yokeDepthMm));
    }
}

public sealed record StatorSlotCoilGeometry(
    double CenterXMm,
    double TangentialWidthMm,
    double AxialLengthMm,
    double RadialStartMm,
    double RadialEndMm);
