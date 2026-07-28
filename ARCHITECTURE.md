# Architecture

## 1. Architectural Style

Use a local-first modular desktop architecture.

```text
React UI
   ↓ typed commands/events
Tauri IPC Boundary
   ↓
Rust Application Services
   ├─ Planning Engine
   ├─ Syllabus Service
   ├─ Mastery Engine
   ├─ Readiness Engine
   ├─ Recovery Planner
   ├─ Journal Service
   ├─ Notification Service
   ├─ Backup Service
   └─ Optional AI Provider Interface
   ↓
SQLite + Markdown + Local Attachments
```

The UI must never contain core scheduling or readiness logic.

## 2. Technology

### Desktop shell

- Tauri 2
- Rust stable
- Windows WebView2
- NSIS or WiX-based Windows installer supported by Tauri

### Frontend

- React
- TypeScript strict mode
- Vite
- React Router
- TanStack Query only where useful
- Zustand or a small typed state store
- Zod for client-side validation
- Recharts only for minimal progress visualizations

### Persistence

- SQLite
- SQL migrations
- Foreign keys enabled
- WAL mode
- transaction boundaries for multi-table changes
- application-level repository interfaces
- Markdown files for journals
- JSON export for backups

### Optional AI

Implement a provider interface:

```ts
interface AiProvider {
  healthCheck(): Promise<AiHealth>;
  explainTopic(input: ExplainTopicInput): Promise<ExplainTopicResult>;
  generateQuiz(input: GenerateQuizInput): Promise<QuizDraft>;
  decomposeAssignment(input: AssignmentInput): Promise<TaskDraft[]>;
  summarizeReflection(input: ReflectionInput): Promise<ReflectionSummary>;
}
```

Providers:

1. `DisabledAiProvider`
2. `LocalLlamaCppProvider` as a future optional provider
3. `CloudProvider` placeholder, disabled by default

The application must not require AI to start.

## 3. Modules

### 3.1 Identity and Settings

Stores:

- student profile;
- institution;
- course;
- branch;
- semester;
- study preferences;
- sustainable daily limits;
- notification settings;
- theme;
- data locations.

### 3.2 Syllabus Module

Entities:

- academic_program;
- semester;
- subject;
- unit;
- topic;
- lab;
- assessment;
- prerequisite;
- resource.

Responsibilities:

- import;
- editing;
- validation;
- prerequisite graph;
- progress aggregation.

### 3.3 Career Curriculum Module

Entities:

- skill_area;
- competency;
- competency_evidence;
- project_requirement;
- readiness_gate.

Must remain distinct from university syllabus.

### 3.4 Task Module

Task types:

- study;
- revision;
- assignment;
- lab;
- exam;
- project;
- career;
- internship;
- personal.

Fields:

- title;
- description;
- due date;
- earliest start;
- estimate;
- actual duration;
- priority;
- urgency;
- importance;
- dependency;
- splittable;
- minimum chunk;
- maximum chunk;
- status;
- evidence requirement.

### 3.5 Planning Engine

Input:

- current date;
- available study windows;
- tasks;
- deadlines;
- prerequisite graph;
- mastery;
- previous completion;
- sustainable load;
- absence days.

Output:

- daily plan;
- reason per item;
- deferred items;
- overload warning;
- recovery requirement.

Planning rules must be deterministic and tested.

Suggested priority score:

```text
deadline urgency
+ academic importance
+ prerequisite impact
+ weakness factor
+ exam proximity
+ overdue factor
- fatigue penalty
- optionality factor
```

Do not expose raw score unless debug mode is enabled.

### 3.6 Recovery Planner

Input:

- missed date range;
- displaced sessions;
- future availability;
- deadlines;
- maximum additional minutes per day.

Rules:

1. Keep deadline-critical work.
2. Protect prerequisite topics.
3. Delay optional career work first.
4. Split splittable tasks.
5. Never exceed the configured hard daily limit.
6. Show unresolved overload instead of hiding it.

### 3.7 Mastery Engine

Each topic has:

- current state;
- confidence;
- last practised;
- next review;
- evidence list;
- forgetting-risk score.

Transitions require evidence.

Examples:

```text
introduced -> practised_guided:
  minimum guided practice evidence

practised_guided -> solved_independently:
  independent exercise passed

solved_independently -> retained:
  delayed review passed

retained -> applied:
  used in project or authentic task
```

### 3.8 Readiness Engine

Use explicit gates, not opaque AI scoring.

Each readiness category contains:

- requirements;
- evidence;
- weight;
- blockers;
- status.

Output:

- level;
- percentage for navigation only;
- blockers;
- next best actions;
- confidence and evidence completeness.

### 3.9 Journal Service

Generate daily Markdown atomically.

Filename:

```text
YYYY-MM-DD.md
```

Use temporary-file write and rename.

### 3.10 Backup Service

Backup contents:

- SQLite database;
- Markdown journals;
- settings;
- imported syllabus;
- attachments manifest;
- application version;
- migration version;
- checksum file.

Support:

- manual backup;
- scheduled backup;
- restore preview;
- restore validation;
- rollback after failed restore.

## 4. Database Outline

Suggested tables:

```text
student_profiles
institutions
academic_programs
semesters
subjects
units
topics
topic_prerequisites
career_skill_areas
competencies
tasks
task_dependencies
study_sessions
mastery_states
mastery_evidence
assessments
assessment_attempts
projects
project_milestones
daily_plans
daily_plan_items
holidays
recovery_plans
journal_entries
readiness_gates
readiness_evidence
notifications
settings
backup_records
schema_migrations
```

Use UUIDs or stable ULIDs.

## 5. Data Safety

- No credentials in source control.
- No silent telemetry.
- No remote data transfer by default.
- No deletion without confirmation.
- Soft-delete important entities where recovery is useful.
- Maintain audit timestamps.
- Back up before destructive migration.
- Validate imported JSON using a versioned schema.
- Reject unsupported future schema versions safely.

## 6. Windows Paths

Use Windows known folders rather than hardcoded usernames.

```text
Application data:
%LOCALAPPDATA%\KadamOne\

User documents:
%USERPROFILE%\Documents\KadamOne\

Journals:
%USERPROFILE%\Documents\KadamOne\Journal\

Backups:
%USERPROFILE%\Documents\KadamOne\Backups\

Exports:
%USERPROFILE%\Documents\KadamOne\Exports\
```

## 7. Release Architecture

Developer build:

```text
scripts\bootstrap-dev.ps1
scripts\build-release.ps1
```

Student release package:

```text
KadamOne-vX.Y.Z-win-x64/
├─ Install-KadamOne.ps1
├─ KadamOne-Setup-x64.exe
├─ checksums.sha256
├─ VERSION.txt
└─ README-STUDENT.txt
```

The student installer script must not download arbitrary dependencies from the internet.

It may:

- verify checksum;
- launch the packaged installer;
- confirm the installed executable exists;
- create a desktop shortcut if the installer did not;
- launch the application.

## 8. Test Architecture

Required:

- unit tests for scheduler;
- unit tests for mastery transitions;
- unit tests for readiness gates;
- unit tests for holiday recovery;
- migration tests;
- import validation tests;
- journal atomic-write tests;
- backup round-trip;
- frontend accessibility checks;
- Tauri command integration tests;
- clean Windows install verification script.

## 9. Performance Targets

- cold startup under 4 seconds on a normal student laptop;
- navigation under 150 ms for local views;
- planning generation under 1 second for normal datasets;
- database under 250 MB for years of normal use excluding attachments;
- no background process when the app is closed unless reminders are explicitly enabled.

## Version 1.2 boundaries

The React domain layer owns deterministic planning, recovery, attendance, grades, recurrence, calculator parsing, learner bands, companion messages, and entitlement decisions. `AppData` version 2 remains a local snapshot; SQLite migration 2 adds normalised future-facing tables without deleting version 1 state.

Optional hosted tutoring follows: Windows desktop → HTTPS application API → validated orchestration/provider → private OpenAI-compatible inference endpoint. Providers are disabled, mock, self-hosted, future external, or bring-your-own-key. The gateway validates both request and response, meters understandable units, and does not retain incognito content.

Curriculum packs are external data contracts with provenance and verification status. Generic maps are never promoted to official status by the application.
