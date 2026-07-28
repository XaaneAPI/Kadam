import { describe, expect, it } from "vitest";
import { generatePlan, priorityScore } from "./planner";
import type { StudyTask } from "./types";

const task = (partial: Partial<StudyTask>): StudyTask => ({
  id: partial.id ?? "task",
  title: partial.title ?? "Task",
  kind: partial.kind ?? "study",
  estimateMinutes: partial.estimateMinutes ?? 30,
  priority: partial.priority ?? 3,
  importance: partial.importance ?? 3,
  splittable: partial.splittable ?? true,
  optional: partial.optional ?? false,
  status: partial.status ?? "planned",
  createdAt: partial.createdAt ?? "2026-01-01T00:00:00Z",
  ...partial
});

describe("deterministic planner", () => {
  it("prioritises an urgent deadline over optional career work", () => {
    const urgent = task({ id: "urgent", dueDate: "2026-07-29", kind: "assignment" });
    const optional = task({
      id: "optional",
      priority: 5,
      importance: 5,
      optional: true,
      kind: "career"
    });
    expect(priorityScore(urgent, "2026-07-28")).toBeGreaterThan(
      priorityScore(optional, "2026-07-28")
    );
  });

  it("splits required work into remaining capacity", () => {
    const plan = generatePlan({
      date: "2026-07-28",
      tasks: [task({ id: "a", estimateMinutes: 40 }), task({ id: "b", estimateMinutes: 50 })],
      capacityMinutes: 60,
      hardMaximumMinutes: 90
    });
    expect(plan.totalMinutes).toBe(60);
    expect(plan.items[1]?.scheduledMinutes).toBe(20);
  });

  it("never adds optional work beyond capacity", () => {
    const plan = generatePlan({
      date: "2026-07-28",
      tasks: [
        task({ estimateMinutes: 60 }),
        task({ id: "optional", optional: true, estimateMinutes: 30 })
      ],
      capacityMinutes: 60,
      hardMaximumMinutes: 90
    });
    expect(plan.items).toHaveLength(1);
    expect(plan.deferred[0]?.id).toBe("optional");
  });

  it("does not plan a task the student moved to a later day", () => {
    const plan = generatePlan({
      date: "2026-07-28",
      tasks: [
        task({ id: "moved", status: "deferred", deferredUntil: "2026-07-29" }),
        task({ id: "today", estimateMinutes: 20 })
      ],
      capacityMinutes: 120,
      hardMaximumMinutes: 180
    });
    expect(plan.items.map((item) => item.id)).toEqual(["today"]);
    expect(plan.postponed.map((item) => item.id)).toEqual(["moved"]);
  });

  it("plans a moved task again once its date arrives", () => {
    const plan = generatePlan({
      date: "2026-07-29",
      tasks: [task({ id: "moved", status: "deferred", deferredUntil: "2026-07-29" })],
      capacityMinutes: 120,
      hardMaximumMinutes: 180
    });
    expect(plan.items.map((item) => item.id)).toEqual(["moved"]);
    expect(plan.postponed).toHaveLength(0);
  });

  it("keeps blocked work out of the plan but still visible", () => {
    const plan = generatePlan({
      date: "2026-07-28",
      tasks: [task({ id: "stuck", status: "blocked" })],
      capacityMinutes: 120,
      hardMaximumMinutes: 180
    });
    expect(plan.items).toHaveLength(0);
    expect(plan.postponed.map((item) => item.id)).toEqual(["stuck"]);
  });

  it("reports overdue required overload instead of hiding it", () => {
    const plan = generatePlan({
      date: "2026-07-28",
      tasks: [
        task({ id: "a", dueDate: "2026-07-27", estimateMinutes: 100 }),
        task({ id: "b", dueDate: "2026-07-28", estimateMinutes: 100 })
      ],
      capacityMinutes: 90,
      hardMaximumMinutes: 150
    });
    expect(plan.overloaded).toBe(true);
  });
});
