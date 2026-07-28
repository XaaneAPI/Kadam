import { describe, expect, it } from "vitest";
import type { TutorProvider } from "../ai-gateway/provider.js";
import type { Lesson } from "../ai-gateway/schemas.js";
import { createApp } from "../api/app.js";

const lesson: Lesson = {
  topic: "Stacks",
  assumedLearnerLevel: "Developing",
  explanation: "A stack stores the most recent item first.",
  whyItMatters: "It supports undo and function calls.",
  prerequisites: ["Arrays"],
  steps: ["Push an item", "Pop the latest item"],
  workedExample: "Push A, push B, pop returns B.",
  commonMistakes: ["Popping an empty stack"],
  recap: "Last in, first out.",
  basicPractice: ["Trace three pushes."],
  guidedApplication: "Build browser back navigation.",
  independentChallenge: "Validate brackets."
};
const provider: TutorProvider = { name: "test", generate: async () => lesson };

describe("tutor API", () => {
  it("validates requests and enforces quota without retaining prompts", async () => {
    const app = createApp(provider, { dailyLimit: 1 });
    const body = {
      requestId: "c1dedca1-0a06-4bf7-96fd-95425112448a",
      topic: "Stacks",
      learnerBand: "developing",
      language: "en",
      incognito: true,
      unit: "basic_explanation"
    };
    const first = await app.inject({
      method: "POST",
      url: "/v1/tutor",
      headers: { "x-student-id": "student-test-1" },
      payload: body
    });
    expect(first.statusCode).toBe(200);
    expect(first.json().retainedContent).toBe(false);
    const second = await app.inject({
      method: "POST",
      url: "/v1/tutor",
      headers: { "x-student-id": "student-test-1" },
      payload: body
    });
    expect(second.statusCode).toBe(429);
    await app.close();
  });
});
