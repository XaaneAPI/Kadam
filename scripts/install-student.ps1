[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$releaseDir = $PSScriptRoot
$setup = Join-Path $releaseDir "KadamOne-Setup-x64.exe"
$checksumFile = Join-Path $releaseDir "checksums.sha256"

try {
    if (-not (Test-Path -LiteralPath $setup)) { throw "The setup application is missing. Extract the complete ZIP and try again." }
    if (-not (Test-Path -LiteralPath $checksumFile)) { throw "The checksum file is missing. Ask the sender for a complete release." }
    $expected = ((Get-Content -LiteralPath $checksumFile -First 1) -split "\s+")[0]
    $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $setup).Hash
    if ($actual -ine $expected) { throw "Safety check failed. The setup file may be incomplete or changed. Do not install it." }

    Write-Host "Safety check passed. Opening KadamOne setup..."
    $process = Start-Process -FilePath $setup -Wait -PassThru
    if ($process.ExitCode -ne 0) { throw "Setup did not finish successfully (code $($process.ExitCode))." }

    # Ask Windows where it actually installed, rather than guessing a folder name.
    $entry = Get-ItemProperty `
        "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*", `
        "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*" `
        -ErrorAction SilentlyContinue |
        Where-Object { $_.DisplayName -eq "KadamOne" } |
        Select-Object -First 1

    $installed = $null
    if ($entry -and $entry.InstallLocation) {
        $folder = $entry.InstallLocation.Trim('"')
        if (Test-Path -LiteralPath $folder) {
            $installed = Get-ChildItem -LiteralPath $folder -Filter "*.exe" -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -ne "uninstall.exe" } |
                Select-Object -First 1 -ExpandProperty FullName
        }
    }

    if (-not $installed) {
        throw "Setup finished but the installed application could not be found. Nothing was launched. Please tell the person who sent you this file."
    }

    Write-Host "KadamOne was installed successfully."
    Write-Host "Installed at: $installed"
    $answer = Read-Host "Open it now? (Y/n)"
    if ([string]::IsNullOrWhiteSpace($answer) -or $answer -match "^[Yy]") {
        Start-Process -FilePath $installed
    } else {
        Write-Host "You can open it any time from the Start Menu."
    }
} catch {
    Write-Error $_.Exception.Message
    exit 1
}
