import { z } from "zod";
import type { AiProviderType } from "../domain/types";

export const lessonResponseSchema = z.object({
  topic: z.string().min(1),
  learnerLevel: z.string().min(1),
  explanation: z.string().min(1),
  whyItMatters: z.string().min(1),
  prerequisites: z.array(z.string()),
  steps: z.array(z.string()).min(1),
  workedExample: z.string().min(1),
  commonMistakes: z.array(z.string()),
  recap: z.string().min(1),
  basicPractice: z.string().min(1),
  guidedApplication: z.string().min(1),
  independentChallenge: z.string().min(1)
});

export type LessonResponse = z.infer<typeof lessonResponseSchema>;
export interface TutorRequest {
  topic: string;
  learnerLevel: string;
  language: "en" | "hi";
  incognito: boolean;
}

export interface AiProvider {
  type: AiProviderType;
  healthCheck(): Promise<{ available: boolean; message: string }>;
  explainTopic(input: TutorRequest): Promise<LessonResponse>;
}

export class DisabledProvider implements AiProvider {
  type = "disabled" as const;
  async healthCheck() {
    return {
      available: false,
      message: "AI is disabled. Free planning features remain available."
    };
  }
  async explainTopic(): Promise<LessonResponse> {
    throw new Error("AI is disabled");
  }
}

export class MockProvider implements AiProvider {
  type = "mock" as const;
  calls = 0;
  async healthCheck() {
    return { available: true, message: "Development tutor is available." };
  }
  async explainTopic(input: TutorRequest): Promise<LessonResponse> {
    this.calls += 1;
    const topic = input.topic.trim();
    return lessonResponseSchema.parse({
      topic,
      learnerLevel: input.learnerLevel,
      explanation: `${topic} is easier to learn when you connect the rule to one small example.`,
      whyItMatters: `Understanding ${topic} helps you solve later university and project work.`,
      prerequisites: ["Basic computer confidence"],
      steps: ["Name the idea", "Trace one example", "Try a similar example yourself"],
      workedExample: `Write down one simple ${topic} example and trace each step.`,
      commonMistakes: ["Copying the example without tracing it", "Skipping prerequisites"],
      recap: `Explain ${topic} in one sentence without looking at notes.`,
      basicPractice: `Identify ${topic} in a worked example.`,
      guidedApplication: `Complete a similar example with one hint.`,
      independentChallenge: `Create and solve your own ${topic} example.`
    });
  }
}

export class SelfHostedProvider implements AiProvider {
  type = "self_hosted" as const;
  constructor(private readonly endpoint: string) {}
  async healthCheck() {
    try {
      const response = await fetch(`${this.endpoint}/health`, {
        signal: AbortSignal.timeout(5000)
      });
      return {
        available: response.ok,
        message: response.ok ? "Tutor service is available." : "Tutor service is unavailable."
      };
    } catch {
      return {
        available: false,
        message: "Tutor service is unavailable. Your offline planner still works."
      };
    }
  }
  async explainTopic(input: TutorRequest) {
    const response = await fetch(`${this.endpoint}/v1/tutor/explain`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input)
    });
    if (!response.ok) throw new Error("The tutor service could not answer.");
    return lessonResponseSchema.parse(await response.json());
  }
}

const explanationCache = new Map<string, LessonResponse>();

export async function cachedExplanation(provider: AiProvider, request: TutorRequest) {
  const key = `${provider.type}:${request.language}:${request.learnerLevel}:${request.topic.trim().toLowerCase()}`;
  if (!request.incognito) {
    const cached = explanationCache.get(key);
    if (cached) return { lesson: cached, cached: true };
  }
  const lesson = await provider.explainTopic(request);
  if (!request.incognito) explanationCache.set(key, lesson);
  return { lesson, cached: false };
}

export function createIncognitoSession() {
  let messages: { role: "student" | "tutor"; text: string }[] = [];
  return {
    add(role: "student" | "tutor", text: string) {
      messages = [...messages, { role, text }];
      return messages;
    },
    snapshot() {
      return messages.map((message) => ({ ...message }));
    },
    clear() {
      messages = [];
    }
  };
}

export function redactSecrets(value: string) {
  return value
    .replace(/\b(sk-[A-Za-z0-9_-]{12,})\b/g, "[REDACTED_API_KEY]")
    .replace(/\b(Bearer\s+)[A-Za-z0-9._-]{12,}\b/gi, "$1[REDACTED]")
    .replace(/\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]");
}
