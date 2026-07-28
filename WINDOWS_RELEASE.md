# Windows Build, Installer, and Remote Delivery

## 1. Goal

The owner and student live separately.

The owner must be able to create a release package and send it to the student.

The student must not need:

- Git;
- Node.js;
- Rust;
- Python;
- Visual Studio;
- developer mode;
- manual environment variables.

The student should receive one folder or ZIP and run a clear installer.

## 2. Required Release Artifacts

Codex must configure Tauri to produce:

- `KadamOne-Setup-x64.exe`
- installed application executable;
- Start Menu shortcut;
- Desktop shortcut when selected;
- uninstall entry;
- version metadata;
- application icon;
- checksum file.

Preferred student flow:

```text
1. Download ZIP
2. Extract ZIP
3. Right-click Install-KadamOne.ps1
4. Run with PowerShell
5. Approve Windows installer
6. Open desktop shortcut
```

Also allow direct execution of the setup `.exe`.

## 3. Developer Bootstrap

Create:

```text
scripts\bootstrap-dev.ps1
```

Responsibilities:

- verify Windows;
- verify PowerShell version;
- install or guide installation of required developer dependencies;
- verify Node.js;
- verify Rust;
- install JavaScript packages;
- run database preparation;
- run checks;
- start development mode.

The script must fail clearly and never continue after a critical dependency failure.

## 4. Release Build Script

Create:

```text
scripts\build-release.ps1
```

Responsibilities:

- clean previous build output;
- verify lockfiles;
- run formatting checks;
- run lint;
- run TypeScript checks;
- run Rust checks;
- run tests;
- build Tauri release;
- locate generated installer;
- generate SHA-256 checksums;
- copy artifacts into a versioned release directory;
- generate student instructions.

## 5. Student Installer Script

Create at release root:

```text
Install-KadamOne.ps1
```

The script must:

1. Determine its own directory.
2. Locate the setup executable.
3. Verify the SHA-256 checksum.
4. Stop on mismatch.
5. Launch installer.
6. Wait for completion where possible.
7. Verify installed application path.
8. Offer to launch the app.
9. Print plain-language success or failure.

The script must not:

- disable Windows Defender;
- bypass SmartScreen;
- alter execution policy globally;
- download unknown binaries;
- request administrator access unless the installer requires it;
- modify unrelated system settings.

## 6. PowerShell Invocation

Because downloaded scripts may be blocked, student documentation may offer this command from the extracted folder:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File ".\Install-KadamOne.ps1"
```

This bypass applies only to the launched process. Do not change the machine-wide policy.

## 7. Installer Trust

Unsigned installers may trigger Windows SmartScreen.

For private family use:

- explain the warning;
- verify the checksum;
- do not instruct the student to disable security tools.

For public distribution:

- obtain a code-signing certificate;
- sign the installer and executable;
- publish checksums;
- use reproducible release procedures.

## 8. Auto-Update

Do not implement auto-update in the first release unless signing and update hosting are configured safely.

For Version 1, use manual update packages:

- export backup;
- run new installer;
- migrate database;
- retain user data;
- verify migration.

## 9. Data Survival Across Updates

User data must not be stored inside the installation directory.

Store data under Windows known user folders.

Uninstall must ask before deleting user data.

## 10. Release Verification

Create:

```text
scripts\verify-release.ps1
```

Checks:

- installer exists;
- checksum matches;
- version metadata exists;
- required README exists;
- ZIP contains correct files;
- no source secrets;
- no development cache;
- no local database from the developer;
- no student personal data.

## 11. Release ZIP

Create:

```text
scripts\create-release-zip.ps1
```

Output:

```text
releases\KadamOne-vX.Y.Z-win-x64.zip
```

Contents:

```text
Install-KadamOne.ps1
KadamOne-Setup-x64.exe
README-STUDENT.txt
VERSION.txt
checksums.sha256
```

## 12. README-STUDENT Content

Use simple language:

```text
KadamOne

1. Extract this ZIP.
2. Open the extracted folder.
3. Double-click the setup application.

If setup is blocked, contact the person who sent you the application.
Do not disable Windows security.

Your study data is stored on your own computer.
The application does not require a paid AI subscription.
```

## 13. Acceptance Test

A clean Windows user account must be able to:

- install;
- launch;
- finish onboarding;
- close;
- reopen with data intact;
- create a journal;
- uninstall;
- retain or remove data based on the chosen option.

## Version 1.2 release naming

The release scripts read version `1.2.0` from `package.json`, build the NSIS installer, verify its checksum, and package `KadamOne-v1.2.0-win-x64.zip`. Existing version 1 student data is upgraded by idempotent migration 2.

The installer is not code-signed in this repository. Do not bypass Windows security. Closed-application reminder delivery also remains a documented blocker for broad distribution.
