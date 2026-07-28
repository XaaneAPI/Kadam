<#
.SYNOPSIS
Builds and signs the KadamOne Android APK.

.DESCRIPTION
The Tauri CLI's own Android build cannot complete on Windows without Developer Mode,
because it symlinks the Rust library into jniLibs and Windows forbids that to
unprivileged users. This script performs the same steps, but copies the library
instead of symlinking, so no system security setting has to be changed.

Two things it must get right, both of which have silently broken a release before:

  1. `--features custom-protocol`. Without it the build is a DEVELOPMENT build that
     loads http://localhost:1420 and shows "Failed to request" on a real phone.
  2. An increasing versionCode. Android refuses to install an update otherwise.

Both are verified before the APK is signed.
#>
[CmdletBinding()]
param(
    [string]$JavaHome = "C:\Program Files\Microsoft\jdk-17.0.19.10-hotspot",
    [string]$AndroidHome = "D:\AI_projects\Artifacts\Android\Sdk",
    [string]$NdkVersion = "26.1.10909125",
    [string]$BuildTools = "34.0.0",
    [string]$Keystore = "D:\AI_projects\Artifacts\Android\kadamone-dev.keystore",
    [string]$KeystorePass = "kadamone-dev",
    [string]$KeyAlias = "kadamone-dev"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repoRoot

$version = (Get-Content -Raw "package.json" | ConvertFrom-Json).version
Write-Host "Building KadamOne $version for Android (arm64)" -ForegroundColor Cyan

# ---------------------------------------------------------------- environment
if (-not (Test-Path $JavaHome)) { throw "JDK not found at $JavaHome" }
if (-not (Test-Path $AndroidHome)) { throw "Android SDK not found at $AndroidHome. Run scripts/bootstrap-android.ps1." }
$ndk = Join-Path $AndroidHome "ndk\$NdkVersion"
if (-not (Test-Path $ndk)) { throw "Android NDK $NdkVersion not found. Run scripts/bootstrap-android.ps1." }
$llvm = Join-Path $ndk "toolchains\llvm\prebuilt\windows-x86_64\bin"
if (-not (Test-Path $llvm)) { throw "NDK toolchain not found at $llvm" }

$env:JAVA_HOME = $JavaHome
$env:ANDROID_HOME = $AndroidHome
$env:ANDROID_SDK_ROOT = $AndroidHome
$env:NDK_HOME = $ndk
$env:PATH = "$env:USERPROFILE\.cargo\bin;$llvm;$JavaHome\bin;$env:PATH"
# cc-rs needs the API-versioned wrapper to cross-compile the bundled SQLite.
$env:CC_aarch64_linux_android = Join-Path $llvm "aarch64-linux-android24-clang.cmd"
$env:AR_aarch64_linux_android = Join-Path $llvm "llvm-ar.exe"
$env:CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER = Join-Path $llvm "aarch64-linux-android24-clang.cmd"

# ---------------------------------------------------------------- frontend
Write-Host "`nBuilding the frontend..." -ForegroundColor Cyan
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }

# ---------------------------------------------------------------- rust library
Write-Host "`nBuilding the Rust library for aarch64-linux-android..." -ForegroundColor Cyan
Push-Location "src-tauri"
try {
    # custom-protocol is what makes this a production build. See the note above.
    & cargo.exe build --release --target aarch64-linux-android --lib --features custom-protocol
    if ($LASTEXITCODE -ne 0) { throw "Rust build failed." }
}
finally { Pop-Location }

$so = "src-tauri\target\aarch64-linux-android\release\libkadamone_lib.so"
if (-not (Test-Path $so)) { throw "The Rust library was not produced at $so" }

# --------------------------------------------------- verify it is a real release
# A development library loads the dev server instead of its own interface, so on a
# real phone it opens to "Failed to request http://localhost:1420".
#
# Choosing the marker took some care. These do NOT work:
#   - "localhost:1420"      appears in both, because the whole config is embedded
#   - the interface's text  appears in neither, because assets are brotli-compressed
#   - the asset filenames   appear in both, because the manifest is embedded either way
# The dev-server client's error string only exists when the dev path is compiled in,
# which makes it the one reliable discriminator.
Write-Host "`nVerifying this is a production build..." -ForegroundColor Cyan
$bytes = [System.IO.File]::ReadAllBytes((Resolve-Path $so))
$text = [System.Text.Encoding]::ASCII.GetString($bytes)
if ($text.Contains("Failed to request")) {
    throw ("This is a DEVELOPMENT build: the dev-server client is compiled in, so the app " +
        "would open to 'Failed to request http://localhost:1420'. The custom-protocol " +
        "feature did not apply.")
}
Write-Host "  Production build confirmed: no dev-server client is present." -ForegroundColor Green

# ---------------------------------------------------------------- jniLibs
# Copy rather than symlink: Windows blocks symlink creation without Developer Mode,
# which is the one step of `tauri android build` that cannot run here.
$jni = "src-tauri\gen\android\app\src\main\jniLibs\arm64-v8a"
New-Item -ItemType Directory -Force -Path $jni | Out-Null
Copy-Item -LiteralPath $so -Destination (Join-Path $jni "libkadamone_lib.so") -Force

# ---------------------------------------------------------------- version code
# Android will not install an update whose versionCode did not increase.
$props = "src-tauri\gen\android\app\tauri.properties"
$parts = $version.Split(".")
$code = ([int]$parts[0]) * 1000000 + ([int]$parts[1]) * 1000 + ([int]$parts[2])
@(
    "// THIS IS AN AUTOGENERATED FILE. DO NOT EDIT THIS FILE DIRECTLY."
    "tauri.android.versionName=$version"
    "tauri.android.versionCode=$code"
) | Set-Content -LiteralPath $props -Encoding ascii
Write-Host "versionName=$version versionCode=$code"

# ---------------------------------------------------------------- gradle
Write-Host "`nAssembling the APK..." -ForegroundColor Cyan
Push-Location "src-tauri\gen\android"
try {
    # The rust task is skipped because the library is already built and copied above.
    & ".\gradlew.bat" assembleArm64Release "-x" rustBuildArm64Release --console=plain
    if ($LASTEXITCODE -ne 0) { throw "Gradle build failed." }
}
finally { Pop-Location }

$unsigned = "src-tauri\gen\android\app\build\outputs\apk\arm64\release\app-arm64-release-unsigned.apk"
if (-not (Test-Path $unsigned)) { throw "Gradle finished but no APK was produced." }

# ---------------------------------------------------------------- sign
$bt = Join-Path $AndroidHome "build-tools\$BuildTools"
if (-not (Test-Path $Keystore)) {
    Write-Host "`nCreating a development signing key..." -ForegroundColor Yellow
    & (Join-Path $JavaHome "bin\keytool.exe") -genkeypair -v -keystore $Keystore -alias $KeyAlias `
        -keyalg RSA -keysize 2048 -validity 10000 -storepass $KeystorePass -keypass $KeystorePass `
        -dname "CN=KadamOne Development, OU=Development, O=KadamOne, L=NA, S=NA, C=IN" | Out-Null
}

New-Item -ItemType Directory -Force -Path "releases" | Out-Null
$out = "releases\KadamOne-v$version-android-arm64.apk"
Remove-Item $out, "$out.idsig" -Force -ErrorAction SilentlyContinue

Write-Host "`nAligning and signing..." -ForegroundColor Cyan
& (Join-Path $bt "zipalign.exe") -p -f 4 $unsigned "$out.tmp"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed." }
& (Join-Path $bt "apksigner.bat") sign --ks $Keystore --ks-pass "pass:$KeystorePass" --key-pass "pass:$KeystorePass" --out $out "$out.tmp"
if ($LASTEXITCODE -ne 0) { throw "Signing failed." }
Remove-Item "$out.tmp", "$out.idsig" -Force -ErrorAction SilentlyContinue

& (Join-Path $bt "apksigner.bat") verify $out
if ($LASTEXITCODE -ne 0) { throw "The signed APK failed verification." }

$hash = (Get-FileHash -Algorithm SHA256 $out).Hash.ToLower()
Set-Content -LiteralPath "$out.sha256" -Value "$hash  $(Split-Path $out -Leaf)" -Encoding ascii

$sizeMb = [math]::Round((Get-Item $out).Length / 1MB, 2)
Write-Host "`nAndroid build complete." -ForegroundColor Green
Write-Host "  APK:      $out ($sizeMb MB)"
Write-Host "  SHA-256:  $hash"
Write-Host "`nThis APK is signed with a DEVELOPMENT key. Generate and back up a release key"
Write-Host "before publishing publicly - losing it means never being able to update the app."
