import { describe, expect, it } from "vitest";
import { calculate } from "./calculator";

describe("safe calculator parser", () => {
  it("handles precedence, brackets, powers, and percentages", () => {
    expect(calculate("2 + 3 * 4")).toBe(14);
    expect(calculate("(2 + 3) ^ 2")).toBe(25);
    expect(calculate("50% * 200")).toBe(100);
  });

  it("never evaluates JavaScript", () => {
    expect(() => calculate("globalThis.alert(1)")).toThrow("Unsupported character");
    expect(() => calculate("1 / 0")).toThrow("Cannot divide by zero");
  });
});
