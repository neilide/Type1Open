using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public static class RequestValidator
{
    public static DerivedRotorParameters CalculateDerivedParameters(BuildRequest request)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;
        var meanChord = (blade.RootChordMm + blade.TipChordMm) / 2.0;
        var meanRadius = (rotor.TipRadiusMm + rotor.HubRadiusMm) / 2.0;
        var bladePitch = 2.0 * Math.PI * meanRadius / rotor.BladeCount;

        return new DerivedRotorParameters
        {
            BladeHeightMm = rotor.TipRadiusMm - rotor.HubRadiusMm,
            MeanRadiusMm = meanRadius,
            AnnulusAreaMm2 = Math.PI * (Math.Pow(rotor.TipRadiusMm, 2) - Math.Pow(rotor.HubRadiusMm, 2)),
            BladePitchAtMeanRadiusMm = bladePitch,
            MeanChordMm = meanChord,
            SolidityEstimate = meanChord / bladePitch,
            TwistDeg = blade.TipStaggerDeg - blade.RootStaggerDeg
        };
    }

    public static bool TryValidate(BuildRequest request, out DerivedRotorParameters? derived, out List<string> errors, out List<string> warnings)
    {
        errors = new List<string>();
        warnings = new List<string>();
        derived = null;

        if (string.IsNullOrWhiteSpace(request.ProjectName))
        {
            errors.Add("Project name is required.");
        }

        if (request.MachineType != "axial_compressor")
        {
            errors.Add("V1 only supports machine_type axial_compressor.");
        }

        if (request.Units.Length != "mm" || request.Units.Angle != "deg")
        {
            errors.Add("Units must be millimeters and degrees.");
        }

        if (string.IsNullOrWhiteSpace(request.SolidWorks.OutputDirectory))
        {
            errors.Add("SolidWorks output_directory is required.");
        }

        var isIntegratedBlisk = request.CadConstruction.Mode == "integrated_blisk";
        if (request.CadConstruction.Mode is not "separate_blade_assembly" and not "integrated_blisk")
        {
            errors.Add("cad_construction.mode must be separate_blade_assembly or integrated_blisk.");
        }

        if (request.Rotor.StageIndex < 1)
        {
            errors.Add("Stage index must be at least 1.");
        }

        if (request.Rotor.BladeCount < 3)
        {
            errors.Add("Blade count must be at least 3.");
        }

        RequirePositive(errors, "Hub radius", request.Rotor.HubRadiusMm);
        RequirePositive(errors, "Tip radius", request.Rotor.TipRadiusMm);
        RequirePositive(errors, "Disk thickness", request.Rotor.DiskThicknessMm);
        RequireNonNegative(errors, "Shaft bore radius", request.Rotor.ShaftBoreRadiusMm);
        RequirePositive(errors, "Root chord", request.Rotor.Blade.RootChordMm);
        RequirePositive(errors, "Tip chord", request.Rotor.Blade.TipChordMm);
        RequirePositive(errors, "Root thickness", request.Rotor.Blade.RootThicknessMm);
        RequirePositive(errors, "Tip thickness", request.Rotor.Blade.TipThicknessMm);
        RequireNonNegative(errors, "Root fillet", request.Rotor.Blade.RootFilletMm);
        RequireNonNegative(errors, "Tip clearance", request.Rotor.Blade.TipClearanceMm);
        if (!isIntegratedBlisk)
        {
            RequirePositive(errors, "Dovetail depth", request.BladeAttachment.DovetailDepthMm);
            RequirePositive(errors, "Dovetail neck width", request.BladeAttachment.DovetailNeckWidthMm);
            RequirePositive(errors, "Dovetail base width", request.BladeAttachment.DovetailBaseWidthMm);
            RequireNonNegative(errors, "Socket clearance", request.BladeAttachment.SocketClearanceMm);
        }

        if (request.Rotor.TipRadiusMm <= request.Rotor.HubRadiusMm)
        {
            errors.Add("Tip radius must be greater than hub radius.");
        }

        if (request.Rotor.ShaftBoreRadiusMm >= request.Rotor.HubRadiusMm)
        {
            errors.Add("Shaft bore radius must be smaller than hub radius.");
        }

        if (request.Rotor.Blade.RootThicknessMm >= request.Rotor.Blade.RootChordMm)
        {
            errors.Add("Root thickness must be less than root chord.");
        }

        if (request.Rotor.Blade.TipThicknessMm >= request.Rotor.Blade.TipChordMm)
        {
            errors.Add("Tip thickness must be less than tip chord.");
        }

        if (!isIntegratedBlisk && request.BladeAttachment.DovetailBaseWidthMm <= request.BladeAttachment.DovetailNeckWidthMm)
        {
            errors.Add("Dovetail base width must be greater than dovetail neck width.");
        }

        if (Math.Abs(request.Rotor.Blade.RootStaggerDeg) > 90)
        {
            errors.Add("Root stagger must be between -90 and 90 degrees.");
        }

        if (Math.Abs(request.Rotor.Blade.TipStaggerDeg) > 90)
        {
            errors.Add("Tip stagger must be between -90 and 90 degrees.");
        }

        if (Math.Abs(request.Rotor.Blade.LeanDeg) > 45)
        {
            errors.Add("Lean must be between -45 and 45 degrees for V1.");
        }

        if (errors.Count > 0)
        {
            return false;
        }

        derived = CalculateDerivedParameters(request);
        if (!isIntegratedBlisk)
        {
            var hubSocketPitchMm = 2.0 * Math.PI * request.Rotor.HubRadiusMm / request.Rotor.BladeCount;
            var socketOpeningMm = request.BladeAttachment.DovetailBaseWidthMm + request.BladeAttachment.SocketClearanceMm;
            if (socketOpeningMm > hubSocketPitchMm * 0.85)
            {
                warnings.Add("Dovetail socket opening consumes most of the hub pitch; lands between sockets may be too thin to print cleanly.");
            }
        }
        else
        {
            warnings.Add("Integrated blisk mode selected; dovetail socket fit checks are intentionally bypassed.");
        }

        if (derived.SolidityEstimate < 0.7)
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Blades may be sparse.");
        }
        else if (derived.SolidityEstimate > 2.0)
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Blades may be overcrowded.");
        }
        else
        {
            warnings.Add($"Solidity estimate is {derived.SolidityEstimate:0.00}. Looks reasonable for first-pass geometry.");
        }

        if (Math.Abs(derived.TwistDeg) > 70)
        {
            warnings.Add($"Twist magnitude is {Math.Abs(derived.TwistDeg):0.0} degrees. First-pass loft may be aggressive.");
        }

        return true;
    }

    private static void RequirePositive(List<string> errors, string label, double value)
    {
        if (!double.IsFinite(value) || value <= 0)
        {
            errors.Add($"{label} must be a positive number.");
        }
    }

    private static void RequireNonNegative(List<string> errors, string label, double value)
    {
        if (!double.IsFinite(value) || value < 0)
        {
            errors.Add($"{label} must be zero or greater.");
        }
    }
}
