# Test map

Automated frontend and deterministic-engine tests live beside the source they verify:

- `src/domain/planner.test.ts` — scoring, splitting, overload, and the rule that
  rescheduled or blocked work is excluded from today's plan but stays visible
- `src/domain/recovery.test.ts`
- `src/domain/mastery.test.ts` — evidence gating, including that failed evidence does not
  count and that one session advances at most one level
- `src/domain/readiness.test.ts`
- `src/domain/defaults.test.ts` — the onboarding "starting point" answer produces a
  different, mastery-tracked first plan for each answer
- `src/App.test.tsx`

Rust migration, atomic journal, persistence, and backup round-trip tests are in
`src-tauri/src/storage.rs`.

Run all available checks with `scripts/bootstrap-dev.ps1 -NoStart`. The Windows
release verification is performed by `scripts/build-release.ps1`.
