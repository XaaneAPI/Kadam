# Public launch checklist

## Passed locally

- [x] Existing repository audited before changes.
- [x] Web production build.
- [x] Frontend unit/integration tests.
- [x] Rust storage/migration tests.
- [x] Server API tests.
- [x] Format and lint checks.
- [x] Source-labelled generic curriculum and import validation.
- [x] Offline core remains available with AI disabled.
- [x] Incognito client test leaves no local conversation state.
- [x] Versioned desktop migration and checksummed backup manifest.

## Required before public hosted-AI launch

- [ ] Production identity, PostgreSQL, Redis, secrets, and deletion workflow.
- [ ] Target GPU model bake-off with checked-in measurements.
- [ ] Load, abuse, prompt-injection, Markdown-sanitisation, and attachment-security tests.
- [ ] Privacy/terms owner and legal approval.
- [ ] Payment owner approval and production credentials, if payments are offered.

## Required before broad Windows distribution

- [ ] Closed-application native reminder helper and delivery tests.
- [ ] Clean separate-user upgrade/install/uninstall test.
- [ ] Windows code-signing certificate and SmartScreen reputation plan.
- [ ] Optional bundled TTS device/licence benchmarks, if distributed.
- [ ] External accessibility and security review.

Unchecked items are release blockers for the named scope; they are not silently treated as passed.
