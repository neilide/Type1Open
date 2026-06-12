namespace HEERO.SolidWorksDriver.Models;

public sealed class DerivedRotorParameters
{
    public double BladeHeightMm { get; init; }

    public double MeanRadiusMm { get; init; }

    public double AnnulusAreaMm2 { get; init; }

    public double BladePitchAtMeanRadiusMm { get; init; }

    public double MeanChordMm { get; init; }

    public double SolidityEstimate { get; init; }

    public double TwistDeg { get; init; }
}
