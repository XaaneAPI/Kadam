# Institution publishing playbook

## Publication model

The recommended model is an institution-owned publisher identity with a documented upstream relationship:

- the institution controls store accounts, domains, signing certificates, privacy pages, and support channels;
- the implementation partner prepares reproducible builds and release evidence;
- the academic owner approves the curriculum/configuration checksum;
- the institution retains the MIT notice and uses KadamOne marks only with permission.

## Windows release

1. Produce a fresh build from a tagged commit.
2. Confirm product name, publisher, version, icon, install/uninstall entry, data migration, and application identifier.
3. Sign the executable and installer using the institution’s protected code-signing process.
4. Test clean install, upgrade, backup/restore, uninstall-with-data-retention, and standard-user operation.
5. Publish installer/ZIP hashes and verification instructions.
6. Test Windows Defender/SmartScreen handling without instructing users to disable security.

Current repository note: the renamed KadamOne source configuration is present, but the checked `KadamOne-Setup-x64.exe` package still reports the former product metadata. Rebuild and verify before publication.

## Android release

1. Treat the current arm64 APK as beta.
2. Test on real devices across supported Android versions, storage pressure, offline/online transitions, notifications, backup, lifecycle termination, accessibility, and upgrade.
3. Use an institution-controlled signing key and protected Play Console account.
4. Complete store data-safety, content-rating, privacy, support, and testing-track requirements.
5. Prefer an Android App Bundle for store distribution when the release process supports it.

## Website

Deploy the static `website/` folder. Before public launch:

- configure real Windows/Android download URLs and checksums;
- resolve the Android availability wording;
- confirm that public terms continue to preserve MIT rights while separating trademark and hosted-service conditions;
- replace placeholder support/contact language;
- publish institution-approved privacy, terms, accessibility, and vulnerability pages;
- add a domain and HTTPS;
- test mobile navigation, keyboard access, reduced motion, all links, and 404 behaviour.

## Release evidence

Archive the commit, build environment, dependency locks, SBOM, licence notices, tests, security scan, curriculum checksum, signed-artifact hashes, store submission details, and approver names for every release.
