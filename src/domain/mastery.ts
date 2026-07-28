import type { MasteryEvidence, MasteryState } from "./types";

const order: MasteryState[] = [
  "not_started",
  "introduced",
  "practised_guided",
  "solved_independently",
  "retained",
  "applied"
];

export function nextMasteryState(current: MasteryState, evidence: MasteryEvidence[]): MasteryState {
  const passed = (kind: MasteryEvidence["kind"]) =>
    evidence.some((item) => item.kind === kind && item.passed);

  if (current === "not_started") return "introduced";
  if (current === "introduced" && passed("guided_practice")) return "practised_guided";
  if (current === "practised_guided" && passed("independent_exercise"))
    return "solved_independently";
  if (current === "solved_independently" && passed("delayed_review")) return "retained";
  if (current === "retained" && passed("project_use")) return "applied";
  return current;
}

export function masteryPercent(state: MasteryState): number {
  return (order.indexOf(state) / (order.length - 1)) * 100;
}
