using System.Globalization;
using System.Text;
using HEERO.SolidWorksDriver.Models;

namespace HEERO.SolidWorksDriver;

public sealed class DesignJustificationWriter
{
    public string Write(BuildRequest request, DerivedRotorParameters derived)
    {
        var outputDirectory = Path.Combine(GetProjectRoot(request.SolidWorks.OutputDirectory), "calculation reports");
        Directory.CreateDirectory(outputDirectory);

        var path = Path.Combine(outputDirectory, $"{SanitizeFileName(request.ProjectName)}_COMP_STAGE_01_ROTOR_DESIGN_JUSTIFICATION.md");
        File.WriteAllText(path, BuildMarkdown(request, derived), Encoding.UTF8);
        return path;
    }

    private static string BuildMarkdown(BuildRequest request, DerivedRotorParameters derived)
    {
        var rotor = request.Rotor;
        var blade = rotor.Blade;

        return $@"# COMP_STAGE_01_ROTOR Mathematical Design Justification

## Design Intent

This first-pass rotor is a deterministic SolidWorks construction from validated parameters. The agent may suggest values, but the CAD driver builds only from approved dimensions in millimeters and degrees.

## Coordinate System

- Shaft axis: SolidWorks Z axis.
- Radial plane: XY plane.
- Positive Z: downstream axial direction.
- Blade span: hub radius to tip radius minus tip clearance.
- Chord direction: axial/tangential plane, rotated by stagger angle.

## Input Parameters

- Blade count: {rotor.BladeCount}
- Hub radius: {Fmt(rotor.HubRadiusMm)} mm
- Tip radius: {Fmt(rotor.TipRadiusMm)} mm
- Disk thickness: {Fmt(rotor.DiskThicknessMm)} mm
- Shaft bore radius: {Fmt(rotor.ShaftBoreRadiusMm)} mm
- Root chord: {Fmt(blade.RootChordMm)} mm
- Tip chord: {Fmt(blade.TipChordMm)} mm
- Root thickness: {Fmt(blade.RootThicknessMm)} mm
- Tip thickness: {Fmt(blade.TipThicknessMm)} mm
- Root stagger: {Fmt(blade.RootStaggerDeg)} deg
- Tip stagger: {Fmt(blade.TipStaggerDeg)} deg
- Sweep: {Fmt(blade.SweepMm)} mm
- Lean: {Fmt(blade.LeanDeg)} deg
- Root fillet: {Fmt(blade.RootFilletMm)} mm
- Tip clearance: {Fmt(blade.TipClearanceMm)} mm

## Derived First-Pass Values

- Blade height = tip_radius - hub_radius = {Fmt(derived.BladeHeightMm)} mm
- Mean radius = (tip_radius + hub_radius) / 2 = {Fmt(derived.MeanRadiusMm)} mm
- Annulus area = pi * (tip_radius^2 - hub_radius^2) = {Fmt(derived.AnnulusAreaMm2)} mm^2
- Blade pitch at mean radius = 2 * pi * mean_radius / blade_count = {Fmt(derived.BladePitchAtMeanRadiusMm)} mm
- Mean chord = (root_chord + tip_chord) / 2 = {Fmt(derived.MeanChordMm)} mm
- Solidity estimate = mean_chord / blade_pitch = {Fmt(derived.SolidityEstimate)}
- Twist = tip_stagger - root_stagger = {Fmt(derived.TwistDeg)} deg

## Why The Blade Pitch Was Chosen

Blade pitch is controlled by circumference at mean radius divided by blade count. This is the first-order spacing relationship for an annular rotor row:

`pitch_mean = 2 * pi * mean_radius / blade_count`

For this rotor the pitch is {Fmt(derived.BladePitchAtMeanRadiusMm)} mm. The solidity estimate compares mean chord against that pitch. Values near 1.0 are useful for a first-pass compressor rotor because the blades are neither obviously sparse nor obviously overcrowded before higher-fidelity aerodynamic loading is known.

## Why The Blade Twist Was Chosen

The V1 blade uses linear stagger interpolation from root to tip. The twist value is:

`twist = tip_stagger - root_stagger`

The resulting twist is {Fmt(derived.TwistDeg)} degrees. This gives a simple radial change in blade orientation so the tip section can differ from the slower-moving root section without introducing CFD-grade airfoil complexity.

## Why The Chord And Thickness Taper Were Chosen

Root and tip chord are linearly interpolated through span sections. Separate-blade mode includes an inboard construction section for the blade root. Integrated blisk mode also uses construction overbuild at both ends: the blade extends `4%` of span inside the hub OD for root capture, and `4%` of span beyond the major rotor radius before a circular trim cut sets the true outer diameter. Thickness is interpolated the same way. This keeps the loft stable and editable while preserving the basic compressor-blade idea that root geometry can be stronger and thicker than tip geometry.

## Why The Hub And Bore Were Chosen

The hub disk is generated as an annular body. The validator requires positive dimensions, tip radius greater than hub radius, and shaft bore radius smaller than hub radius. Those constraints protect the SolidWorks driver from impossible geometry before COM automation starts.

## Why This Is Not A Final Aerodynamic Design

This rationale is a first-pass mathematical audit trail, not a full turbomachinery design report. It does not yet include velocity triangles, pressure ratio targets, incidence/deviation correlations, stress constraints, modal analysis, cooling, or manufacturability limits. Those belong in later design passes after the V1 rotor generation path is reliable.
";
    }

    private static string Fmt(double value) => value.ToString("0.###", CultureInfo.InvariantCulture);

    private static string GetProjectRoot(string solidWorksOutputDirectory)
    {
        var outputDirectory = Path.GetFullPath(solidWorksOutputDirectory);
        var directoryInfo = new DirectoryInfo(outputDirectory);
        if (directoryInfo.Name.Equals("CAD files", StringComparison.OrdinalIgnoreCase) && directoryInfo.Parent is not null)
        {
            return directoryInfo.Parent.FullName;
        }

        return outputDirectory;
    }

    private static string SanitizeFileName(string value)
    {
        var invalidChars = Path.GetInvalidFileNameChars();
        var builder = new StringBuilder(value.Length);
        foreach (var character in value)
        {
            builder.Append(invalidChars.Contains(character) ? '_' : character);
        }

        return builder.ToString();
    }
}
