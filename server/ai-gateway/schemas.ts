import { z } from "zod";

export const tutorRequestSchema = z.object({
  requestId: z.string().uuid(),
  topic: z.string().trim().min(2).max(200),
  learnerBand: z.enum([
    "foundation",
    "developing",
    "progressing",
    "strong",
    "excellent",
    "mastery"
  ]),
  language: z.enum(["en", "hi", "hinglish"]).default("en"),
  incognito: z.boolean().default(true),
  unit: z.enum(["basic_explanation", "practice_set", "answer_review"]).default("basic_explanation")
});

export const lessonSchema = z.object({
  topic: z.string(),
  assumedLearnerLevel: z.string(),
  explanation: z.string(),
  whyItMatters: z.string(),
  prerequisites: z.array(z.string()),
  steps: z.array(z.string()),
  workedExample: z.string(),
  commonMistakes: z.array(z.string()),
  recap: z.string(),
  basicPractice: z.array(z.string()),
  guidedApplication: z.string(),
  independentChallenge: z.string()
});

export type TutorRequest = z.infer<typeof tutorRequestSchema>;
export type Lesson = z.infer<typeof lessonSchema>;
