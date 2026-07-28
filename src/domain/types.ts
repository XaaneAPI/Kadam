import type { Licence } from "./licence";

export type TaskStatus =
  | "planned"
  | "in_progress"
  | "completed"
  | "partially_completed"
  | "blocked"
  | "deferred"
  | "cancelled";

export type TaskKind =
  | "study"
  | "revision"
  | "assignment"
  | "lab"
  | "exam"
  | "project"
  | "career"
  | "internship"
  | "personal";

export type MasteryState =
  | "not_started"
  | "introduced"
  | "practised_guided"
  | "solved_independently"
  | "retained"
  | "applied";

export interface StudentProfile {
  name: string;
  college: string;
  degree: string;
  branch: string;
  semester: number;
  studyMinutes: number;
  restDay: string;
  careerInterest: string;
  admissionBatch?: string;
  interfaceLanguage?: "en" | "hi";
  curriculumLanguage?: "en" | "hi";
}

export type CurriculumSourceStatus =
  | "officially_verified"
  | "institution_verified"
  | "community_contributed"
  | "student_created"
  | "generic_roadmap"
  | "deprecated";

export interface CurriculumPackMetadata {
  id: string;
  schemaVersion: 1;
  title: string;
  programme: string;
  regulation: string;
  version: string;
  sourceUrl: string;
  sourceDate: string;
  status: CurriculumSourceStatus;
  checksum: string;
  lastReviewedDate: string;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  attended: number;
  total: number;
  targetPercent: number;
}

export interface GradeRule {
  letter: string;
  minimumPercent: number;
  points: number;
}

export interface CourseMark {
  id: string;
  subjectId: string;
  internal: number;
  external: number;
  maximum: number;
  credits: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  kind: "class" | "study" | "exam" | "deadline" | "project" | "holiday";
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  recurrence?: "none" | "daily" | "weekly";
  reminderMinutes?: number;
}

export type CompanionState =
  | "idle"
  | "greeting"
  | "speaking"
  | "thinking"
  | "studying"
  | "focus_session"
  | "task_completed"
  | "perfect_quiz"
  | "deadline_approaching"
  | "overdue_work"
  | "exam_period"
  | "resting"
  | "offline"
  | "muted"
  | "ai_unavailable";

export interface CompanionSettings {
  enabled: boolean;
  voiceMode: "text_only" | "brief" | "reminders" | "full";
  mutedUntil?: string;
  quietStart: string;
  quietEnd: string;
  volume: number;
  rate: number;
  voiceName?: string;
  reducedMotion: boolean;
}

export type AiProviderType = "disabled" | "mock" | "self_hosted" | "external" | "byok";

export interface AiEntitlement {
  mode: "disabled" | "introductory" | "credits" | "monthly_pass" | "sponsored" | "byok";
  remainingUnits: number;
  dailyLimit: number;
  monthlyLimit: number;
  usedToday: number;
  usedThisMonth: number;
}

export interface AiUsageRecord {
  id: string;
  provider: AiProviderType;
  unit: "basic_explanation" | "practice_set" | "answer_review" | "document" | "image" | "session";
  units: number;
  createdAt: string;
  success: boolean;
  incognito: boolean;
}

export interface StudyTask {
  id: string;
  title: string;
  kind: TaskKind;
  subject?: string;
  dueDate?: string;
  estimateMinutes: number;
  priority: number;
  importance: number;
  splittable: boolean;
  optional: boolean;
  status: TaskStatus;
  reason?: string;
  topicId?: string;
  createdAt: string;
  /** Set when the student reschedules a task. The planner ignores it until this date. */
  deferredUntil?: string;
}

export interface PlanItem extends StudyTask {
  scheduledMinutes: number;
  score: number;
}

export interface DailyPlan {
  date: string;
  items: PlanItem[];
  totalMinutes: number;
  capacityMinutes: number;
  /** Available work that did not fit inside today's capacity. */
  deferred: StudyTask[];
  /** Work the student rescheduled or marked blocked, so it was not considered today. */
  postponed: StudyTask[];
  overloaded: boolean;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  color: string;
  progress: number;
  nextTopic: string;
}

export interface Holiday {
  id: string;
  date: string;
  minutesAvailable: number;
}

export interface MasteryEvidence {
  kind: "guided_practice" | "independent_exercise" | "delayed_review" | "project_use";
  passed: boolean;
  recordedAt: string;
}

export interface TopicMastery {
  topicId: string;
  topic: string;
  state: MasteryState;
  evidence: MasteryEvidence[];
}

export interface Project {
  id: string;
  title: string;
  category: "university" | "personal";
  projectType?:
    | "first_year_mini"
    | "subject"
    | "laboratory"
    | "hackathon"
    | "group"
    | "internship"
    | "third_year"
    | "capstone"
    | "portfolio";
  deadline?: string;
  progress: number;
  milestones: { id: string; title: string; complete: boolean }[];
  /** Where the code lives, so the student can point an interviewer at it. */
  repoUrl?: string;
  /** What the student built, what broke, and what they would change next time. */
  reflection?: string;
  problemStatement?: string;
  motivation?: string;
  requirements?: string;
  research?: string;
  feasibility?: string;
  architecture?: string;
  testingEvidence?: string;
  deploymentUrl?: string;
  reportUrl?: string;
  presentationUrl?: string;
  individualContribution?: string;
  teacherFeedback?: string;
  vivaQuestions?: string[];
  portfolioSummary?: string;
}

export interface StudySession {
  id: string;
  taskId: string;
  taskTitle: string;
  focusedMinutes: number;
  difficulty: number;
  independent: boolean;
  notes: string;
  completedAt: string;
}

export interface ReadinessRequirement {
  id: string;
  area: string;
  label: string;
  met: boolean;
}

export interface AppData {
  version: 2;
  onboarded: boolean;
  profile: StudentProfile;
  subjects: Subject[];
  tasks: StudyTask[];
  holidays: Holiday[];
  mastery: TopicMastery[];
  projects: Project[];
  sessions: StudySession[];
  readiness: ReadinessRequirement[];
  theme: "light" | "dark" | "system";
  notifications: boolean;
  curriculumPacks: CurriculumPackMetadata[];
  attendance: AttendanceRecord[];
  marks: CourseMark[];
  gradeRules: GradeRule[];
  events: CalendarEvent[];
  companion: CompanionSettings;
  aiProvider: AiProviderType;
  aiEntitlement: AiEntitlement;
  /** KadamOne Pro state: unlock source, and any discount held for checkout. */
  licence: Licence;
  aiUsage: AiUsageRecord[];
  examMode: boolean;
  calculatorHistory: { expression: string; result: string; createdAt: string }[];
}
