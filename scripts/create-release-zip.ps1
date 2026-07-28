[CmdletBinding()]
param([Parameter(Mandatory = $true)][string]$Version)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
$releaseName = "KadamOne-v$Version-win-x64"
$source = Join-Path $repoRoot "releases\$releaseName"
$zip = Join-Path $repoRoot "releases\$releaseName.zip"

if (-not (Test-Path -LiteralPath $source)) { throw "Release folder does not exist: $source" }
if (Test-Path -LiteralPath $zip) { Remove-Item -LiteralPath $zip -Force }
# -Path (not -LiteralPath) so the wildcard expands; -LiteralPath would look for a file
# literally named "*" and silently produce no archive.
Compress-Archive -Path (Join-Path $source "*") -DestinationPath $zip -CompressionLevel Optimal
if (-not (Test-Path -LiteralPath $zip)) { throw "Release ZIP was not created: $zip" }
Write-Host "Created $zip"
