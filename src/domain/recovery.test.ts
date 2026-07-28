import { describe, expect, it } from "vitest";
import { proposeRecovery } from "./recovery";
import type { StudyTask } from "./types";

const base: StudyTask = {
  id: "required",
  title: "Required task",
  kind: "assignment",
  estimateMinutes: 60,
  priority: 5,
  importance: 5,
  splittable: true,
  optional: false,
  status: "deferred",
  createdAt: "2026-07-28"
};

describe("holiday recovery", () => {
  it("caps additional daily work", () => {
    const proposal = proposeRecovery(
      [base],
      ["2026-07-29", "2026-07-30", "2026-07-31"],
      120,
      20,
      []
    );
    expect(proposal.days.every((day) => day.addedMinutes <= 20)).toBe(true);
    expect(proposal.unresolvedMinutes).toBe(0);
  });

  it("moves optional work into postponed instead of hiding overload", () => {
    const proposal = proposeRecovery(
      [{ ...base, optional: true, splittable: false }],
      ["2026-07-29"],
      120,
      20,
      []
    );
    expect(proposal.postponed).toHaveLength(1);
    expect(proposal.unresolvedMinutes).toBe(0);
  });

  it("does not schedule on a full holiday", () => {
    const proposal = proposeRecovery([base], ["2026-07-29", "2026-07-30"], 120, 60, [
      { id: "h", date: "2026-07-29", minutesAvailable: 0 }
    ]);
    expect(proposal.days[0]?.date).toBe("2026-07-30");
  });
});
