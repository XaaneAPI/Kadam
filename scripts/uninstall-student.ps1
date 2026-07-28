[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$uninstallRoots = @(
    "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
    "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*"
)
$entry = Get-ItemProperty $uninstallRoots -ErrorAction SilentlyContinue |
    Where-Object { $_.DisplayName -eq "KadamOne" } |
    Select-Object -First 1
if (-not $entry) { throw "KadamOne is not listed as installed." }

Write-Host "Your journals and study data will be kept unless you remove them separately."
$command = $entry.UninstallString.Trim('"')
Start-Process -FilePath $command -Wait
Write-Host "Uninstall finished. Study data was kept."
