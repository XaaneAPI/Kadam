# KadamOne

## Product Summary

KadamOne is a Windows-first, local-first desktop application for a beginner university student entering B.Tech Computer Science and Engineering.

The application must tell the student:

- what to study today;
- what concepts must be learned next;
- how university syllabus topics connect to internship skills;
- how much work has actually been completed;
- whether a topic was only viewed or genuinely understood;
- how missed days or holidays affect the plan;
- when the student is ready to build projects, apply for internships, and attend interviews;
- which university assignments, laboratory tasks, projects, tests, and deadlines require attention.

The user is a complete beginner. The interface and language must remain friendly, calm, clear, and non-technical wherever possible.

## Core Product Principle

This is not a chatbot with a todo list.

It is a deterministic student learning and planning system with optional AI assistance.

The scheduling, progress, readiness, mastery, deadline, syllabus, recovery, and reporting systems must continue to work without any AI model or paid API.

AI is optional and may be used only for:

- simple explanations;
- example generation;
- quiz generation;
- assignment decomposition;
- reflection summaries;
- code feedback;
- mock interviews;
- project suggestions.

## Target User

- First-year or early-stage B.Tech CSE student
- Zero or very limited computer-science knowledge
- Studies at a university in Bhilai/Durg
- Does not live with the application owner
- Needs a simple Windows installer and desktop shortcut
- Must be able to use the application without development tools

## Target Platform

Primary:

- Windows 11
- x64
- Desktop `.exe`
- Offline-first
- Local SQLite database
- Markdown learning journals
- Local notifications
- Automatic local backups

Development:

- Windows 11
- PowerShell
- Git
- Node.js LTS
- Rust stable
- Tauri 2
- React
- TypeScript

## Required Deliverables

Codex must produce:

1. A complete Tauri desktop application.
2. A signed-ready Windows installer build configuration.
3. A portable or installed `.exe`.
4. A one-command PowerShell bootstrap script for the developer/owner.
5. A separate one-command PowerShell installation script for the student.
6. Desktop and Start Menu shortcuts.
7. Local database migration system.
8. First-launch onboarding.
9. Import/export and backup.
10. Documentation and tests.
11. A release folder that can be uploaded to Google Drive or another file-sharing service.

## Required Repository Output

```text
kadamone/
├─ README.md
├─ ARCHITECTURE.md
├─ UI.md
├─ APPLICATION.md
├─ WINDOWS_RELEASE.md
├─ CODEX_MASTER_PROMPT.md
├─ package.json
├─ src/
├─ src-tauri/
├─ scripts/
│  ├─ bootstrap-dev.ps1
│  ├─ build-release.ps1
│  ├─ install-student.ps1
│  ├─ uninstall-student.ps1
│  ├─ verify-release.ps1
│  └─ create-release-zip.ps1
├─ docs/
├─ tests/
├─ fixtures/
├─ releases/
└─ .github/workflows/
```

## Functional Scope

### 1. Onboarding

Collect:

- student name;
- university/college;
- degree;
- branch;
- admission batch;
- current semester;
- class timetable;
- subjects;
- syllabus source;
- exam dates;
- available study hours;
- preferred weekly rest day;
- current knowledge assessment;
- initial career interests;
- laptop capability;
- notification preference.

The app must permit uncertainty. The student may select “I do not know yet” for career direction.

### 2. University Syllabus

The application must support:

- manual subject creation;
- syllabus import from structured JSON;
- future PDF-assisted extraction;
- semester, subject, unit, topic, lab, assignment, test, and project hierarchy;
- prerequisites;
- credits;
- exam weight;
- career relevance;
- topic study-hour estimates;
- editable syllabus data.

Do not hardcode an unverified college syllabus.

### 3. Career Roadmap

Maintain a separate career curriculum covering:

- computer fundamentals;
- keyboard/file/folder confidence;
- terminal basics;
- programming fundamentals;
- one primary language;
- debugging;
- Git and GitHub;
- data structures;
- algorithms;
- SQL;
- databases;
- operating systems;
- computer networks;
- web/backend foundations;
- APIs;
- testing;
- deployment;
- communication;
- résumé;
- projects;
- internship applications;
- interview preparation.

### 4. Daily Planning

Generate a daily plan from:

- deadlines;
- subject priority;
- exam proximity;
- missing prerequisites;
- weak topics;
- available time;
- sustainable workload;
- overdue tasks;
- study history;
- planned holidays;
- optional career tasks.

The plan must be editable and explain why each item was selected.

### 5. Mastery

A topic cannot become mastered by a single checkbox.

Use these states:

```text
not_started
introduced
practised_guided
solved_independently
retained
applied
```

Evidence may include:

- elapsed focus time;
- quiz score;
- self-explanation;
- independent exercise;
- project use;
- spaced review result.

### 6. Holiday and Missed-Day Recovery

The user can select one or more unavailable days.

The system must:

- identify displaced work;
- preserve urgent deadlines;
- move optional work first;
- prevent unsafe daily overload;
- redistribute work over future days;
- show additional daily minutes;
- allow manual approval.

### 7. Projects and Assignments

Support:

- university assignments;
- laboratory records;
- semester projects;
- personal projects;
- examinations;
- certifications;
- internship applications.

Each item may contain:

- milestones;
- subtasks;
- deadline;
- dependencies;
- estimated duration;
- actual duration;
- attachments;
- repository URL;
- screenshots;
- notes;
- completion evidence.

### 8. Internship Readiness

Readiness must be evidence-based and explainable.

Required readiness areas:

- programming;
- problem solving;
- debugging;
- Git/GitHub;
- databases/SQL;
- project completion;
- code explanation;
- communication;
- résumé;
- application habits;
- interview performance.

Status levels:

```text
foundation
guided_learner
project_ready
internship_preparation_ready
application_ready
interview_ready
```

Never guarantee employment or internships.

### 9. Markdown Journal

Create one Markdown file per day.

Default location:

```text
%USERPROFILE%\Documents\KadamOne\Journal\
```

The daily journal must contain:

- planned tasks;
- completed tasks;
- study time;
- quiz results;
- difficult concepts;
- reflection;
- tomorrow’s priorities.

### 10. Offline-First Operation

The application must remain fully usable without internet.

All essential student data must remain local unless the user explicitly exports or enables future synchronization.

## Non-Goals for Version 1

Do not include:

- social network;
- public profiles;
- cloud accounts;
- mandatory login;
- paid API requirement;
- automatic college portal scraping;
- surveillance;
- webcam monitoring;
- fake internship guarantees;
- addictive streak punishment;
- cryptocurrency;
- advertisements.

## Quality Requirements

- strict TypeScript;
- Rust clippy clean;
- format and lint checks;
- database migrations;
- unit tests;
- integration tests;
- deterministic scheduler tests;
- corrupted-data recovery tests;
- backup/restore tests;
- installer verification;
- no silent data deletion;
- atomic writes for journals and backups;
- clear error messages;
- accessible keyboard navigation.

## Definition of Done

The project is complete only when:

- the owner can build it with one PowerShell command;
- the release produces a Windows installer and application executable;
- the student can install it without Node.js, Rust, Python, Git, or a terminal;
- first launch completes onboarding;
- the student can create subjects and tasks;
- a daily plan can be generated;
- a holiday can be scheduled and workload recovered;
- journal files are created;
- progress and readiness are calculated;
- backup and restore work;
- tests pass;
- the release is documented and reproducible.

## Version 1.2

Version 1.2 adds free attendance/marks/SGPA tools, Exam Mode, exact-time recurring events, an offline calculator, expanded project evidence, a data-derived SVG companion with installed Windows speech, source-labelled curriculum contracts, and optional hosted tutoring behind quotas and an incognito-by-default UI. AI is disabled by default and is never required for the planner.

Start with [VERSION_1_2.md](VERSION_1_2.md), [FREE_VS_AI_FEATURE_MATRIX.md](FREE_VS_AI_FEATURE_MATRIX.md), and [PUBLIC_LAUNCH_CHECKLIST.md](PUBLIC_LAUNCH_CHECKLIST.md). The checklist distinguishes completed local engineering from infrastructure and public-launch blockers.
