import { describe, expect, it } from "vitest";
import { millisecondsUntilMidnight, toIsoDate, todayIso } from "./clock";

describe("device date", () => {
  it("uses the device's own calendar day, not UTC", () => {
    // 01:30 on 29 July in the local timezone. In India this is 20:00 on 28 July UTC,
    // so toISOString() would report the previous day and show yesterday's plan.
    const lateNight = new Date(2026, 6, 29, 1, 30, 0);
    expect(toIsoDate(lateNight)).toBe("2026-07-29");
  });

  it("does not drift late in the evening either", () => {
    // 23:30 local. West of UTC this would roll forward a day under toISOString().
    const lateEvening = new Date(2026, 6, 29, 23, 30, 0);
    expect(toIsoDate(lateEvening)).toBe("2026-07-29");
  });

  it("zero-pads months and days", () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("handles the last moment of a year", () => {
    expect(toIsoDate(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
  });

  it("returns a well-formed date for right now", () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("midnight rollover", () => {
  it("counts down to the next local midnight", () => {
    const at2300 = new Date(2026, 6, 29, 23, 0, 0);
    expect(millisecondsUntilMidnight(at2300)).toBe(60 * 60 * 1000);
  });

  it("never returns zero, so a timer cannot spin", () => {
    const justBeforeMidnight = new Date(2026, 6, 29, 23, 59, 59, 999);
    expect(millisecondsUntilMidnight(justBeforeMidnight)).toBeGreaterThan(0);
  });

  it("gives a full day just after midnight", () => {
    const justAfter = new Date(2026, 6, 29, 0, 0, 0);
    expect(millisecondsUntilMidnight(justAfter)).toBe(24 * 60 * 60 * 1000);
  });
});
