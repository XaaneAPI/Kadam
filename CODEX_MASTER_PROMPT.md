# Codex Master Execution Prompt

You are the principal engineer responsible for completing the Windows desktop application described in this repository.

Read these files completely before changing code:

1. `README.md`
2. `ARCHITECTURE.md`
3. `UI.md`
4. `APPLICATION.md`
5. `WINDOWS_RELEASE.md`

## Mission

Build a production-quality, local-first Windows desktop application named **KadamOne** for a complete beginner entering B.Tech Computer Science and Engineering.

The student and owner live separately. The owner must be able to build a release and send one ZIP to the student. The student must be able to install and use the application without developer tools.

## Authority

You may:

- initialize the repository;
- create and edit project files;
- install development dependencies;
- use Tauri 2, Rust, React, TypeScript, Vite, and SQLite;
- create database migrations;
- create PowerShell scripts;
- create tests;
- build Windows release artifacts;
- fix errors;
- improve implementation details while preserving the specifications.

Do not:

- require a paid API;
- require cloud login;
- hardcode an unverified college syllabus;
- remove Windows security protections;
- silently collect telemetry;
- claim internship guarantees;
- replace deterministic planning with an opaque LLM;
- leave core workflows as mock interfaces.

## Implementation Order

### Phase 0 — Repository and Verification

- Inspect the workspace.
- Initialize Git if needed.
- Create the required repository structure.
- Lock dependency versions.
- Add formatting, lint, strict typing, tests, and CI.
- Record architectural decisions.

### Phase 1 — Tauri Shell and Design System

- Create Tauri 2 desktop shell.
- Create React TypeScript frontend.
- Implement routing.
- Implement light and dark themes.
- Implement accessible navigation and reusable components.
- Add application icon placeholders if final assets are unavailable.

### Phase 2 — Persistence

- Add SQLite.
- Add migration runner.
- Implement repositories.
- Enable foreign keys and WAL mode.
- Add backup-safe known-folder paths.
- Add seed fixtures only for development.

### Phase 3 — Onboarding and Settings

- Build full onboarding.
- Persist profile and study preferences.
- Allow editing after onboarding.
- Produce first plan preview.

### Phase 4 — Syllabus and Career Roadmap

- Build university syllabus hierarchy.
- Build separate career curriculum.
- Add manual editing.
- Add versioned JSON import/export.
- Add prerequisite graph validation.
- Add default generic beginner curriculum.

### Phase 5 — Tasks and Planning

- Build task management.
- Build deterministic planning engine.
- Explain task selection.
- Handle overload.
- Add focus sessions and time capture.

### Phase 6 — Mastery and Assessments

- Add mastery states.
- Add evidence.
- Add fixed quizzes.
- Prevent checkbox-only mastery.
- Add spaced review scheduling.

### Phase 7 — Holiday Recovery

- Add holiday selection.
- Calculate displaced work.
- Redistribute tasks safely.
- Show unresolved conflicts.
- Require approval before applying changes.

### Phase 8 — Projects, Journal, and Reviews

- Add university and personal projects.
- Add milestones.
- Generate atomic Markdown journals.
- Add weekly and monthly reviews.
- Add export.

### Phase 9 — Internship Readiness

- Implement configurable evidence gates.
- Add readiness ladder.
- Show blockers and next actions.
- Add estimated readiness range only when evidence is sufficient.

### Phase 10 — Windows Release

- Configure installer.
- Produce setup `.exe`.
- Create developer bootstrap script.
- Create release build script.
- Create student installer script.
- Create checksum verification.
- Create release ZIP.
- Verify on a clean Windows user account or document any infrastructure blocker precisely.

## Required PowerShell Files

Create and test:

```text
scripts\bootstrap-dev.ps1
scripts\build-release.ps1
scripts\install-student.ps1
scripts\uninstall-student.ps1
scripts\verify-release.ps1
scripts\create-release-zip.ps1
```

The release ZIP must contain a root-level student installer script.

## UI Standard

The UI must be polished enough to use as a portfolio application.

Do not produce:

- generic template UI;
- AI-style gradients everywhere;
- dense enterprise tables as primary screens;
- permanent chat sidebar;
- excessive animations;
- fake metrics.

Prioritize:

- calm student-friendly appearance;
- readable typography;
- clear next action;
- strong empty states;
- accessible controls;
- consistent spacing;
- realistic sample data only in development mode.

## Testing Standard

At minimum, test:

- planning priority;
- overload handling;
- holiday recovery;
- task splitting;
- mastery transitions;
- readiness gates;
- import validation;
- database migrations;
- journal atomic writes;
- backup restore;
- clean first launch;
- persistence after restart;
- installer artifact verification.

## Evidence Rules

Do not report success unless verified.

Maintain:

- test output;
- build output;
- release paths;
- screenshots;
- known limitations;
- unresolved infrastructure issues.

Do not fabricate a clean-machine installer test if one was not performed.

## Completion Report

When finished, create:

```text
FINAL_IMPLEMENTATION_REPORT.md
```

Include:

- architecture;
- implemented features;
- file map;
- database schema;
- tests;
- screenshots;
- installer path;
- release ZIP path;
- exact student installation instructions;
- limitations;
- future work;
- evidence that core mode requires no paid API.

The mission is complete only when the application works as a Windows desktop app and a non-developer student can install it from the release package.
