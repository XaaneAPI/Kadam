[CmdletBinding()]
param([Parameter(Mandatory = $true)][string]$Version)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$name = "KadamOne-v$Version-win-x64"
$folder = Join-Path $repoRoot "releases\$name"
$required = @(
    "Install-KadamOne.ps1",
    "KadamOne-Setup-x64.exe",
    "README-STUDENT.txt",
    "VERSION.txt",
    "checksums.sha256"
)
foreach ($file in $required) {
    if (-not (Test-Path -LiteralPath (Join-Path $folder $file))) { throw "Release is missing $file" }
}
$expected = ((Get-Content -LiteralPath (Join-Path $folder "checksums.sha256") -First 1) -split "\s+")[0]
$actual = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $folder "KadamOne-Setup-x64.exe")).Hash
if ($actual -ine $expected) { throw "Installer checksum does not match." }
$installerInfo = (Get-Item -LiteralPath (Join-Path $folder "KadamOne-Setup-x64.exe")).VersionInfo
$installerVersion = $installerInfo.ProductVersion
if ($installerVersion -ne $Version) { throw "Installer product version is $installerVersion, expected $Version." }
if ($installerInfo.ProductName -ne "KadamOne") {
    throw "Installer product name is $($installerInfo.ProductName), expected KadamOne."
}
if ($installerInfo.FileDescription -ne "KadamOne") {
    throw "Installer description is $($installerInfo.FileDescription), expected KadamOne."
}
if ((Get-Content -Raw -LiteralPath (Join-Path $folder "VERSION.txt")).Trim() -ne $Version) { throw "VERSION.txt does not match." }
$zip = Join-Path $repoRoot "releases\$name.zip"
if (-not (Test-Path -LiteralPath $zip)) { throw "Release ZIP is missing." }

$unsafe = Get-ChildItem -LiteralPath $folder -Recurse -File | Where-Object {
    $_.Extension -in @(".db", ".sqlite", ".env", ".key", ".pem")
}
if ($unsafe) { throw "Release contains unsafe developer or personal data: $($unsafe.Name -join ', ')" }
Write-Host "Release verification passed."
