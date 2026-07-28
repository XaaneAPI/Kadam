# Application Behavior Specification

## 1. First-Day Experience

At the end of onboarding, the student must receive a useful first plan.

The application should not require complete syllabus data before becoming usable.

Minimum first-day output:

- one computer-basics task;
- one programming-foundation task;
- one university subject task if subjects are known;
- one short reflection;
- realistic total time.

## 2. Beginner Baseline Assessment

Use a non-threatening assessment.

Topics:

- files and folders;
- browser use;
- typing;
- installing/opening applications;
- understanding of programming;
- mathematical comfort;
- problem-solving comfort;
- English technical reading comfort;
- available study time.

Do not label the user unintelligent.

## 3. Default Foundation Curriculum

Until an exact college syllabus is imported, provide a generic first-stage curriculum:

### Stage 0 — Computer Confidence

- operating system basics;
- files and folders;
- downloads;
- compressed files;
- application installation;
- browser search;
- keyboard shortcuts;
- basic troubleshooting;
- safe internet habits.

### Stage 1 — Programming Foundations

- what a program is;
- algorithms;
- flowcharts;
- variables;
- data types;
- input/output;
- operators;
- conditions;
- loops;
- functions;
- arrays;
- strings;
- debugging.

### Stage 2 — Developer Foundations

- IDE;
- terminal;
- Git;
- GitHub;
- README;
- basic testing;
- reading errors;
- documentation.

### Stage 3 — Core CSE Foundations

- data structures;
- algorithms;
- databases;
- operating systems;
- networks;
- software engineering.

This curriculum must be editable and versioned.

## 4. Planning Rules

### Daily capacity

Maintain:

- normal daily study capacity;
- minimum useful day;
- maximum sustainable day;
- hard maximum;
- preferred session length;
- break preference.

### Plan composition

A normal day should mix:

- urgent university work;
- one core learning block;
- revision;
- optional career progress where capacity exists.

### Overload

When required workload exceeds capacity:

- warn;
- identify deadlines;
- offer trade-offs;
- move optional work;
- never silently overload.

## 5. Time Estimation

Store:

- original estimate;
- adjusted estimate;
- actual time;
- confidence.

Update estimates using recent history but cap adjustment rates to avoid unstable plans.

## 6. Task Completion

A task may be:

```text
planned
in_progress
completed
partially_completed
blocked
deferred
cancelled
```

Completion does not automatically equal mastery.

## 7. Study Session Capture

Store:

- start/end;
- pauses;
- task;
- topic;
- actual focused minutes;
- difficulty;
- help level;
- completion;
- notes;
- evidence.

## 8. Quiz Rules

Quizzes may be:

- fixed question bank;
- manually entered;
- optionally AI-generated.

AI-generated questions must be clearly marked and editable.

Quiz score contributes to mastery only when:

- question count is sufficient;
- answer key exists;
- attempt is complete;
- score threshold is met.

## 9. Internship Readiness Rules

Readiness areas and example minimum evidence:

### Programming

- syntax fundamentals;
- independent programs;
- debugging;
- code reading.

### Problem Solving

- beginner problems;
- intermediate problems;
- unfamiliar problem;
- time-bounded practice.

### Developer Tools

- Git repository creation;
- commits;
- branches;
- pull-request understanding;
- terminal usage.

### Data

- SQL basics;
- schema understanding;
- CRUD;
- joins.

### Projects

- at least two completed projects;
- one project beyond a tutorial;
- README;
- screenshots;
- setup instructions;
- explanation evidence.

### Communication

- explain one project;
- explain one bug;
- explain one trade-off;
- answer mock interview questions.

### Application Readiness

- résumé;
- GitHub cleanup;
- profile;
- role targets;
- application tracker.

The exact policy must be configurable.

## 10. Estimated Readiness Date

The app may estimate a range based on:

- incomplete gates;
- average weekly progress;
- consistency;
- current study capacity;
- scheduled university workload.

Always show:

```text
This is an estimate, not a guarantee.
```

Do not show a date when evidence is insufficient.

## 11. University Task Intake

Quick-add fields:

- title;
- type;
- subject;
- deadline;
- estimated time;
- notes;
- attachment;
- can split;
- priority.

The application should suggest a breakdown but require user approval.

## 12. Notifications

Allowed:

- study session reminder;
- deadline warning;
- plan review;
- weekly review;
- backup reminder.

Avoid:

- guilt messages;
- excessive reminders;
- notifications during configured quiet hours.

## 13. Weekly Review

Generate:

- planned hours;
- completed hours;
- completion ratio;
- topics advanced;
- topics needing review;
- assignments completed;
- missed deadlines;
- workload realism;
- next week recommendations.

## 14. Monthly Review

Generate:

- subject progress;
- career progress;
- consistency;
- project milestones;
- readiness movement;
- strongest areas;
- blockers;
- plan changes.

## 15. Export

Support:

- full JSON backup;
- Markdown journals;
- CSV task history;
- PDF report as a later enhancement;
- project portfolio summary as Markdown.

## 16. Error Handling

Examples:

- corrupted database: preserve original, offer recovery;
- failed journal write: retry and preserve unsaved text;
- invalid syllabus import: show exact validation errors;
- failed backup: never report success;
- missing attachment: show reference and recovery option;
- unsupported version: refuse unsafe downgrade.

## 17. Privacy

- no cloud account required;
- no analytics by default;
- no hidden network calls;
- optional AI networking must be visible;
- local data folder can be opened from settings;
- user can export and delete their data.

## 18. Future Enhancements

Only after Version 1 is stable:

- verified college syllabus importer;
- timetable OCR;
- PDF syllabus extraction;
- local AI tutor;
- parent/mentor export report;
- optional encrypted sync;
- Android companion;
- university portal integration;
- scholarship/internship discovery.

## Version 1.2 application surface

The navigation now includes Academic, Calculator, and Tutor modules. Academic handles attendance targets and configurable credit-weighted grades. Calendar stores exact start/end times and daily/weekly recurrence. Projects record lifecycle evidence and factual portfolio summaries. The companion always displays its message and speaks only through an explicitly selected installed voice outside quiet/mute periods.

Tutor sessions default to incognito and display that remote inference still transmits the question. Disabled or failed AI leaves every local module available.
