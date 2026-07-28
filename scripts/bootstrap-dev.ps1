[CmdletBinding()]
param([switch]$NoStart)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot

if (-not $IsWindows -and $PSVersionTable.PSEdition -eq "Core") {
    throw "KadamOne development requires Windows."
}
if ($PSVersionTable.PSVersion.Major -lt 5) {
    throw "PowerShell 5.1 or newer is required."
}

function Require-Command([string]$Name, [string]$Help) {
    if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
        throw "$Name was not found. $Help"
    }
}

Require-Command "node.exe" "Install Node.js LTS from https://nodejs.org/"
Require-Command "npm.cmd" "Reinstall Node.js LTS and include npm."
Require-Command "rustc.exe" "Install Rust stable from https://rustup.rs/"
Require-Command "cargo.exe" "Install Rust stable from https://rustup.rs/"

$vsWhere = Join-Path ${env:ProgramFiles(x86)} "Microsoft Visual Studio\Installer\vswhere.exe"
if (-not (Test-Path -LiteralPath $vsWhere)) {
    throw "Microsoft C++ Build Tools are required for Tauri. Install Visual Studio 2022 Build Tools with the Desktop development with C++ workload."
}
$cppTools = & $vsWhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
if (-not $cppTools) {
    throw "The Visual Studio C++ workload is missing. Add Desktop development with C++ in Visual Studio Installer."
}

$nodeMajor = [int]((node.exe --version).TrimStart("v").Split(".")[0])
if ($nodeMajor -lt 20) { throw "Node.js 20 or newer is required." }

Write-Host "Installing locked JavaScript dependencies..."
& npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed." }

Write-Host "Running checks..."
& npm.cmd run lint
if ($LASTEXITCODE -ne 0) { throw "Lint failed." }
& npm.cmd test
if ($LASTEXITCODE -ne 0) { throw "Tests failed." }
& cargo.exe test --manifest-path "src-tauri\Cargo.toml"
if ($LASTEXITCODE -ne 0) { throw "Rust tests failed." }

if (-not $NoStart) {
    Write-Host "Starting KadamOne in development mode..."
    & npm.cmd run tauri dev
}
