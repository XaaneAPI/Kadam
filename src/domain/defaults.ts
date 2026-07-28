import { FREE_LICENCE } from "./licence";
import type { AppData, StudyTask, TopicMastery } from "./types";

const today = new Date();
const dateAfter = (days: number) => {
  const date = new Date(today);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

/** How much computing the student has done before, collected during onboarding. */
export type ComfortLevel = "new" | "some" | "coded";

interface FoundationTopic {
  id: string;
  title: string;
  topic: string;
  subject: string;
  kind: StudyTask["kind"];
  minutes: number;
}

const FOUNDATIONS: Record<ComfortLevel, FoundationTopic[]> = {
  new: [
    {
      id: "files-folders",
      title: "Learn how files and folders are organised",
      topic: "Files and folders",
      subject: "Computer confidence",
      kind: "study",
      minutes: 25
    },
    {
      id: "what-is-program",
      title: "Understand what a computer program does",
      topic: "What is a program?",
      subject: "Programming foundations",
      kind: "career",
      minutes: 35
    }
  ],
  some: [
    {
      id: "what-is-program",
      title: "Understand what a computer program does",
      topic: "What is a program?",
      subject: "Programming foundations",
      kind: "career",
      minutes: 30
    },
    {
      id: "variables-types",
      title: "Practise variables, data types, and input or output",
      topic: "Variables and data types",
      subject: "Programming foundations",
      kind: "career",
      minutes: 40
    }
  ],
  coded: [
    {
      id: "editor-setup",
      title: "Set up your code editor and run one program from start to finish",
      topic: "Editor and running code",
      subject: "Developer foundations",
      kind: "career",
      minutes: 30
    },
    {
      id: "loops-functions",
      title: "Write a small program that uses a loop and a function",
      topic: "Loops and functions",
      subject: "Programming foundations",
      kind: "career",
      minutes: 45
    }
  ]
};

const REFLECTION_TASK: StudyTask = {
  id: "reflection-first",
  title: "Write a short end-of-day reflection",
  kind: "personal",
  estimateMinutes: 10,
  priority: 1,
  importance: 2,
  splittable: false,
  optional: true,
  status: "planned",
  createdAt: today.toISOString()
};

/**
 * Turns the onboarding "starting point" answer into the student's first tasks, so the
 * question actually changes where they begin.
 */
export function startingPoint(comfort: ComfortLevel): {
  tasks: StudyTask[];
  mastery: TopicMastery[];
} {
  const topics = FOUNDATIONS[comfort] ?? FOUNDATIONS.new;
  return {
    tasks: [
      ...topics.map((topic, index) => ({
        id: topic.id,
        title: topic.title,
        kind: topic.kind,
        subject: topic.subject,
        estimateMinutes: topic.minutes,
        priority: 3,
        importance: index === 0 ? 4 : 5,
        splittable: topic.minutes >= 30,
        optional: false,
        status: "planned" as const,
        topicId: topic.id,
        createdAt: today.toISOString()
      })),
      { ...REFLECTION_TASK }
    ],
    mastery: topics.map((topic) => ({
      topicId: topic.id,
      topic: topic.topic,
      state: "not_started" as const,
      evidence: []
    }))
  };
}

const initial = startingPoint("new");

export const defaultData: AppData = {
  version: 2,
  onboarded: false,
  profile: {
    name: "",
    college: "",
    degree: "B.Tech",
    branch: "Computer Science and Engineering",
    semester: 1,
    studyMinutes: 120,
    restDay: "Sunday",
    careerInterest: "I do not know yet"
  },
  subjects: [],
  tasks: initial.tasks,
  holidays: [],
  mastery: initial.mastery,
  projects: [
    {
      id: "project-starter",
      title: "My first command-line calculator",
      category: "personal",
      progress: 0,
      milestones: [
        { id: "m1", title: "Plan inputs and outputs", complete: false },
        { id: "m2", title: "Build the four operations", complete: false },
        { id: "m3", title: "Test and write a README", complete: false }
      ]
    }
  ],
  sessions: [],
  readiness: [
    { id: "r1", area: "Programming", label: "Write 3 small programs independently", met: false },
    { id: "r2", area: "Problem solving", label: "Solve 20 beginner problems", met: false },
    {
      id: "r3",
      area: "Developer tools",
      label: "Create and maintain a Git repository",
      met: false
    },
    { id: "r4", area: "Data", label: "Use SQL CRUD and joins", met: false },
    { id: "r5", area: "Projects", label: "Finish two documented projects", met: false },
    { id: "r6", area: "Communication", label: "Explain a project and one trade-off", met: false },
    { id: "r7", area: "Applications", label: "Prepare résumé and role targets", met: false }
  ],
  theme: "system",
  notifications: true,
  curriculumPacks: [
    {
      id: "generic-computing-foundations-v1",
      schemaVersion: 1,
      title: "Generic computing foundations",
      programme: "Related computing and digital-technology programmes",
      regulation: "Generic, not an official university syllabus",
      version: "1.0.0",
      sourceUrl: "local://curriculum/generic/computing-foundations.json",
      sourceDate: "2026-07-28",
      status: "generic_roadmap",
      checksum: "generated-at-build-time",
      lastReviewedDate: "2026-07-28"
    }
  ],
  attendance: [],
  marks: [],
  gradeRules: [
    { letter: "O", minimumPercent: 90, points: 10 },
    { letter: "A+", minimumPercent: 80, points: 9 },
    { letter: "A", minimumPercent: 70, points: 8 },
    { letter: "B+", minimumPercent: 60, points: 7 },
    { letter: "B", minimumPercent: 50, points: 6 },
    { letter: "P", minimumPercent: 40, points: 5 },
    { letter: "F", minimumPercent: 0, points: 0 }
  ],
  events: [],
  companion: {
    enabled: true,
    voiceMode: "text_only",
    quietStart: "22:00",
    quietEnd: "07:00",
    volume: 0.8,
    rate: 1,
    reducedMotion: false
  },
  aiProvider: "disabled",
  aiEntitlement: {
    mode: "disabled",
    remainingUnits: 0,
    dailyLimit: 5,
    monthlyLimit: 30,
    usedToday: 0,
    usedThisMonth: 0
  },
  licence: { ...FREE_LICENCE },
  aiUsage: [],
  examMode: false,
  calculatorHistory: []
};

export const demoDeadline = dateAfter(4);
