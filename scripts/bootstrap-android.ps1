<#
.SYNOPSIS
Installs the Android toolchain needed to build KadamOne for Android.

Everything large (SDK, NDK) goes to $SdkRoot, which defaults to a folder on the
D: drive so the Windows system drive is not filled.
#>
[CmdletBinding()]
param(
    [string]$SdkRoot = "D:\AI_projects\Artifacts\Android\Sdk",
    [string]$CmdlineToolsUrl = "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip",
    [string]$Platform = "android-34",
    [string]$BuildTools = "34.0.0",
    [string]$NdkVersion = "26.1.10909125"
)

$ErrorActionPreference = "Stop"

function Find-Jdk {
    if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME "bin\java.exe"))) { return $env:JAVA_HOME }
    $candidates = Get-ChildItem "C:\Program Files\Microsoft\jdk-*", "C:\Program Files\Eclipse Adoptium\jdk-*" -Directory -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending
    foreach ($c in $candidates) {
        if (Test-Path (Join-Path $c.FullName "bin\java.exe")) { return $c.FullName }
    }
    throw "No JDK found. Install one with: winget install Microsoft.OpenJDK.17"
}

$jdk = Find-Jdk
$env:JAVA_HOME = $jdk
Write-Host "JAVA_HOME = $jdk"

New-Item -ItemType Directory -Force -Path $SdkRoot | Out-Null
$sdkManager = Join-Path $SdkRoot "cmdline-tools\latest\bin\sdkmanager.bat"

if (-not (Test-Path $sdkManager)) {
    $zip = Join-Path $env:TEMP "android-cmdline-tools.zip"
    Write-Host "Downloading Android command-line tools..."
    Invoke-WebRequest -Uri $CmdlineToolsUrl -OutFile $zip -UseBasicParsing
    $staging = Join-Path $env:TEMP "android-cmdline-staging"
    if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
    Expand-Archive -Path $zip -DestinationPath $staging -Force
    # The zip contains cmdline-tools/*; sdkmanager requires it at cmdline-tools/latest/*
    $target = Join-Path $SdkRoot "cmdline-tools\latest"
    New-Item -ItemType Directory -Force -Path $target | Out-Null
    Copy-Item -Path (Join-Path $staging "cmdline-tools\*") -Destination $target -Recurse -Force
    Remove-Item $zip -Force
    Remove-Item $staging -Recurse -Force
}
if (-not (Test-Path $sdkManager)) { throw "sdkmanager was not installed at $sdkManager" }

$env:ANDROID_HOME = $SdkRoot
$env:ANDROID_SDK_ROOT = $SdkRoot

$packages = @(
    "platform-tools",
    "platforms;$Platform",
    "build-tools;$BuildTools",
    "ndk;$NdkVersion"
)

# sdkmanager reads licence answers from stdin. The NDK carries an extra licence that
# is only offered once the package is requested, so accept licences BEFORE and AFTER
# requesting packages, and write the answers to a file rather than piping a string —
# piping loses the trailing newline the prompt waits for.
$answers = Join-Path $env:TEMP "android-licence-answers.txt"
Set-Content -LiteralPath $answers -Value (,"y" * 200) -Encoding ascii

function Accept-Licences {
    Write-Host "Accepting SDK licences..."
    cmd /c "`"$sdkManager`" --sdk_root=`"$SdkRoot`" --licenses < `"$answers`"" | Out-Null
}

Accept-Licences
foreach ($p in $packages) {
    Write-Host "Installing $p ..."
    cmd /c "`"$sdkManager`" --sdk_root=`"$SdkRoot`" `"$p`" < `"$answers`""
    if ($LASTEXITCODE -ne 0) {
        # A first failure is usually an unaccepted licence surfaced by this package.
        Accept-Licences
        cmd /c "`"$sdkManager`" --sdk_root=`"$SdkRoot`" `"$p`" < `"$answers`""
        if ($LASTEXITCODE -ne 0) { throw "Failed to install Android package: $p" }
    }
}
Remove-Item $answers -Force -ErrorAction SilentlyContinue

Write-Host "Adding Rust Android targets..."
$rustup = Join-Path $env:USERPROFILE ".cargo\bin\rustup.exe"
foreach ($t in @("aarch64-linux-android", "armv7-linux-androideabi", "i686-linux-android", "x86_64-linux-android")) {
    & $rustup target add $t
    if ($LASTEXITCODE -ne 0) { throw "Failed to add Rust target $t" }
}

$ndkHome = Join-Path $SdkRoot "ndk\$NdkVersion"
Write-Host ""
Write-Host "Android toolchain ready."
Write-Host "  JAVA_HOME       = $jdk"
Write-Host "  ANDROID_HOME    = $SdkRoot"
Write-Host "  NDK_HOME        = $ndkHome"
Write-Host ""
Write-Host "Set these for the current shell before running 'npm run tauri android ...':"
Write-Host "  `$env:JAVA_HOME='$jdk'; `$env:ANDROID_HOME='$SdkRoot'; `$env:NDK_HOME='$ndkHome'"
