# UI and UX Specification

## 1. Design Direction

The interface must feel like a calm student companion, not:

- an enterprise dashboard;
- a hacker tool;
- a gaming launcher;
- a generic AI chat application;
- a school punishment system.

Visual qualities:

- clean;
- warm;
- spacious;
- friendly;
- readable;
- encouraging without becoming childish;
- low cognitive load.

## 2. Design Tokens

### Color roles

Use semantic tokens rather than hardcoded component colors.

```text
background
surface
surface-muted
text-primary
text-secondary
border
accent
accent-soft
success
warning
danger
info
focus-ring
```

Default direction:

- warm off-white background;
- white or soft-grey cards;
- calm blue, indigo, or violet primary accent;
- green only for confirmed completion;
- amber for attention;
- red only for genuine deadline risk or destructive actions.

Support light and dark mode.

### Typography

- Use a modern system font stack.
- Large readable headings.
- Minimum body size: 15 px.
- Avoid tiny labels.
- Maintain clear hierarchy.

### Shape and spacing

- medium rounded corners;
- subtle borders;
- restrained shadows;
- generous spacing;
- no excessive gradients;
- no glassmorphism;
- no neon effects.

## 3. Navigation

Desktop sidebar:

```text
Home
Today
Roadmap
Subjects
Projects
Calendar
Journal
Readiness
Settings
```

Sidebar can collapse.

The sidebar also carries a short "Why this matters" panel above the primary action,
reminding the student why managing their own learning, tools, and AI habits is worth the
effort. It hides when the sidebar is collapsed or the window is too short, because the
primary action must never be pushed out of view. The onboarding sidebar shows the longer
version of the same panel.

This panel must stay honest: it may explain what the student can control, and must never
promise a job, an internship, or a placement.

The most prominent action is:

```text
Start Focus Session
```

AI is contextual, not a permanent chat panel.

## 4. Screens

### 4.1 First Launch

Steps:

1. Welcome
2. Student profile
3. College/course
4. Current semester
5. Timetable
6. Subjects
7. Available study time
8. Beginner assessment
9. Notifications
10. First plan preview

Never present more than one conceptual decision per screen.

### 4.2 Home

Header:

```text
Good morning, <name>
Semester <n> · Week <n>
```

Sections:

- today’s next action;
- planned vs completed time;
- upcoming deadlines;
- current streak shown gently;
- university progress;
- career progress;
- one supportive insight.

Example:

```text
Today is slightly overloaded.
Move the optional Git lesson to Saturday?
[Move it] [Keep plan]
```

### 4.3 Today

Show a chronological or priority-based plan.

Each task card:

- title;
- subject/category;
- duration;
- reason;
- start button;
- reschedule;
- mark blocked;
- mark complete;
- add note.

Do not allow one-click mastery from this screen.

### 4.4 Focus Session

Minimal view:

- task name;
- timer;
- short goal;
- pause;
- finish;
- “I’m stuck” action;
- distraction-free notes.

At completion ask:

- Did you complete it? (yes / partly / not yet — this sets the task status, and only
  "yes" records mastery evidence)
- How difficult was it?
- Could you do it without help?
- What confused you?

"I'm stuck" saves the elapsed time and marks the task blocked rather than discarding the
session. Blocked work stays visible under "Not planned today".

### 4.5 Roadmap

Two tabs:

```text
University
Career
```

Views:

- timeline;
- dependency map;
- semester list.

Avoid rendering a huge graph by default. Show the current neighborhood around the selected topic.

### 4.6 Subject Detail

Display:

- subject progress;
- next topic;
- units;
- labs;
- assessments;
- notes;
- resources;
- exam relevance;
- career relevance.

Topic card states:

```text
Not started
Learning
Practising
Independent
Retained
Applied
```

### 4.7 Projects

Tabs:

```text
University
Personal
```

Each project has:

- overview;
- milestones;
- tasks;
- evidence;
- repository;
- screenshots;
- reflection;
- explanation practice.

### 4.8 Calendar

Support:

- month;
- week;
- agenda;
- deadlines;
- classes;
- study sessions;
- holidays;
- exams.

Drag-and-drop may be added only if accessible alternatives exist.

### 4.9 Holiday Planner

Flow:

1. Select unavailable dates.
2. Choose full or partial day.
3. Preview affected work.
4. Review recovery proposal.
5. Approve or edit.
6. Save.

Show:

- displaced hours;
- urgent items;
- postponed optional items;
- additional future minutes;
- unresolved conflicts.

### 4.10 Journal

Views:

- today;
- daily archive;
- weekly summary;
- monthly summary.

Markdown editor must provide:

- plain editing;
- preview;
- autosave;
- open folder;
- export.

### 4.11 Readiness

Show an evidence-based readiness ladder.

```text
Foundation
Guided learner
Project ready
Internship preparation ready
Application ready
Interview ready
```

For every locked level show:

- requirements met;
- missing requirements;
- evidence;
- next three actions.

Avoid a single unexplained score.

### 4.12 Settings

Sections:

- student;
- academic;
- schedule;
- notifications;
- appearance;
- local data;
- backup;
- AI;
- about.

## 5. Empty States

Every empty state must guide the beginner.

Bad:

```text
No data.
```

Good:

```text
No subjects have been added yet.
Add your first-semester subjects so the app can create your study plan.
[Add subjects]
```

## 6. Language Rules

Use:

- short sentences;
- concrete next actions;
- beginner-friendly explanations;
- supportive but honest language.

Avoid:

- unexplained acronyms;
- exaggerated motivation;
- guilt;
- “You failed”;
- “You are behind everyone”;
- internship guarantees.

Preferred:

```text
This topic needs another practice session.
```

Not:

```text
You failed to master this topic.
```

## 7. Accessibility

- full keyboard navigation;
- visible focus states;
- screen-reader labels;
- sufficient contrast;
- no color-only status communication;
- reduced-motion support;
- scalable text;
- 44 px target size where practical;
- accessible modal behavior;
- no auto-playing sound.

## 8. Responsive Behavior

Primary target is Windows desktop.

Support window widths from approximately 1024 px upward.

For narrower windows:

- collapse sidebar;
- convert multi-column cards to one column;
- preserve primary action;
- never hide deadlines or recovery warnings.

## 9. UI Acceptance Criteria

- A beginner can identify the next study task within five seconds.
- A student can add an assignment in under one minute.
- A holiday recovery plan can be created without reading documentation.
- Readiness blockers are understandable without AI.
- No essential workflow depends on chat.
- The interface remains usable offline.

## Companion and AI additions

The original SVG companion stays at the edge of the workspace and can be collapsed. Its text uses live task/deadline data, never invented encouragement or guilt. Voice, mute, quiet hours, installed voice, volume, rate, and motion are adjustable.

The Tutor is a destination, not the homepage. It shows the learner band, quota, incognito status, provider availability, and structured lesson sections. Network/provider failures use plain fallback language and do not block local work.
