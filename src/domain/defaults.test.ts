import { describe, expect, it } from "vitest";
import { startingPoint, type ComfortLevel } from "./defaults";

const levels: ComfortLevel[] = ["new", "some", "coded"];

describe("onboarding starting point", () => {
  it("gives a complete beginner computer-confidence work first", () => {
    const start = startingPoint("new");
    expect(start.tasks[0]?.topicId).toBe("files-folders");
  });

  it("skips computer basics for a student who has already coded", () => {
    const start = startingPoint("coded");
    expect(start.tasks.map((task) => task.topicId)).not.toContain("files-folders");
  });

  it("produces a different starting plan for each answer", () => {
    const signatures = levels.map((level) =>
      startingPoint(level)
        .tasks.map((task) => task.id)
        .join(",")
    );
    expect(new Set(signatures).size).toBe(levels.length);
  });

  it("tracks mastery for every foundation topic it schedules", () => {
    for (const level of levels) {
      const start = startingPoint(level);
      const topicIds = start.tasks
        .map((task) => task.topicId)
        .filter((id): id is string => Boolean(id));
      expect(start.mastery.map((topic) => topic.topicId).sort()).toEqual(topicIds.sort());
    }
  });

  it("keeps every starting plan inside a gentle first day", () => {
    for (const level of levels) {
      const total = startingPoint(level).tasks.reduce((sum, task) => sum + task.estimateMinutes, 0);
      expect(total).toBeLessThanOrEqual(90);
    }
  });
});
