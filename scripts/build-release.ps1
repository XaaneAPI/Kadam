[CmdletBinding()]
param([switch]$SkipChecks)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot
$package = Get-Content -Raw -LiteralPath "package.json" | ConvertFrom-Json
$version = $package.version
$releaseName = "KadamOne-v$version-win-x64"
$releaseDir = Join-Path $repoRoot "releases\$releaseName"

if (-not (Test-Path -LiteralPath "package-lock.json")) { throw "package-lock.json is required. Run npm install once and commit it." }
if (-not $SkipChecks) {
    & npm.cmd ci
    if ($LASTEXITCODE -ne 0) { throw "Dependency installation failed." }
    & npm.cmd run format:check
    if ($LASTEXITCODE -ne 0) { throw "Formatting check failed." }
    & npm.cmd run lint
    if ($LASTEXITCODE -ne 0) { throw "Lint failed." }
    & npm.cmd test
    if ($LASTEXITCODE -ne 0) { throw "Frontend tests failed." }
    & npm.cmd --prefix server ci
    if ($LASTEXITCODE -ne 0) { throw "Server dependency installation failed." }
    & npm.cmd --prefix server test
    if ($LASTEXITCODE -ne 0) { throw "Server tests failed." }
    & npm.cmd --prefix server run build
    if ($LASTEXITCODE -ne 0) { throw "Server build failed." }
    & npm.cmd --prefix server audit --audit-level=moderate
    if ($LASTEXITCODE -ne 0) { throw "Server dependency audit failed." }
    & cargo.exe fmt --manifest-path "src-tauri\Cargo.toml" -- --check
    if ($LASTEXITCODE -ne 0) { throw "Rust formatting check failed." }
    & cargo.exe clippy --manifest-path "src-tauri\Cargo.toml" -- -D warnings
    if ($LASTEXITCODE -ne 0) { throw "Rust clippy failed." }
    & cargo.exe test --manifest-path "src-tauri\Cargo.toml"
    if ($LASTEXITCODE -ne 0) { throw "Rust tests failed." }
}

& npm.cmd run tauri build -- --bundles nsis
if ($LASTEXITCODE -ne 0) { throw "Windows application build failed." }

$installerPath = Join-Path $repoRoot "src-tauri\target\release\bundle\nsis\KadamOne_$($version)_x64-setup.exe"
if (-not (Test-Path -LiteralPath $installerPath)) {
    throw "Tauri completed but the expected KadamOne NSIS setup executable was not found: $installerPath"
}
$installer = Get-Item -LiteralPath $installerPath

if (Test-Path -LiteralPath $releaseDir) {
    Remove-Item -LiteralPath $releaseDir -Recurse -Force
}
New-Item -ItemType Directory -Path $releaseDir | Out-Null
$setupName = "KadamOne-Setup-x64.exe"
Copy-Item -LiteralPath $installer.FullName -Destination (Join-Path $releaseDir $setupName)
Copy-Item -LiteralPath "scripts\install-student.ps1" -Destination (Join-Path $releaseDir "Install-KadamOne.ps1")
Copy-Item -LiteralPath "docs\README-STUDENT.txt" -Destination $releaseDir
Set-Content -LiteralPath (Join-Path $releaseDir "VERSION.txt") -Value $version -Encoding ascii
$hash = (Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $releaseDir $setupName)).Hash.ToLowerInvariant()
Set-Content -LiteralPath (Join-Path $releaseDir "checksums.sha256") -Value "$hash  $setupName" -Encoding ascii

& "$PSScriptRoot\create-release-zip.ps1" -Version $version
& "$PSScriptRoot\verify-release.ps1" -Version $version
Write-Host "Release ready: $releaseDir"
