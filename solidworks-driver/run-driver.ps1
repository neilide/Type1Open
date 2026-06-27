param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$RequestPath
)

$ErrorActionPreference = "Stop"

$dotnetRoot = Join-Path $env:USERPROFILE ".dotnet"
$dotnetExe = Join-Path $dotnetRoot "dotnet.exe"

if (-not (Test-Path $dotnetExe)) {
    throw "TurboForge SolidWorks driver requires the .NET 6 SDK at '$dotnetRoot'. Install from https://dotnet.microsoft.com/download/dotnet/6.0"
}

$sdks = & $dotnetExe --list-sdks
if (-not $sdks) {
    throw "No .NET SDKs found under '$dotnetRoot'. The Program Files dotnet host is not sufficient; use the user SDK at '$dotnetRoot'."
}

$env:DOTNET_ROOT = $dotnetRoot
if ($env:PATH -notlike "*$dotnetRoot*") {
    $env:PATH = "$dotnetRoot;$dotnetRoot\tools;" + $env:PATH
}

$projectPath = Join-Path $PSScriptRoot "src\HEERO.SolidWorksDriver\HEERO.SolidWorksDriver.csproj"
& $dotnetExe run --project $projectPath -- (Resolve-Path $RequestPath)
