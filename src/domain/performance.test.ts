import { describe, expect, it } from "vitest";
import { performanceBand } from "./performance";

describe("adaptive performance bands", () => {
  it.each([
    [39, "Foundation support required"],
    [40, "Developing"],
    [60, "Progressing"],
    [80, "Strong"],
    [90, "Excellent"],
    [100, "Mastery attempt passed"]
  ])("maps %i percent deterministically", (score, expected) => {
    expect(performanceBand(score as number, 100)).toBe(expected);
  });
});
