import { describe, expect, it } from "vitest";
import { canConsume, consume } from "./entitlements";

const wallet = {
  mode: "credits" as const,
  remainingUnits: 10,
  dailyLimit: 5,
  monthlyLimit: 20,
  usedToday: 2,
  usedThisMonth: 8
};

describe("AI quota enforcement", () => {
  it("blocks disabled, exhausted, and over-limit usage", () => {
    expect(canConsume({ ...wallet, mode: "disabled" }, 1).reason).toBe("disabled");
    expect(canConsume({ ...wallet, usedToday: 5 }, 1).reason).toBe("daily_limit");
    expect(canConsume({ ...wallet, remainingUnits: 0 }, 1).reason).toBe("insufficient_units");
  });

  it("consumes understandable usage units without going negative", () => {
    const updated = consume(wallet, 3);
    expect(updated.remainingUnits).toBe(7);
    expect(updated.usedToday).toBe(5);
  });
});
