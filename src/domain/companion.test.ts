import { describe, expect, it } from "vitest";
import { canSpeak, companionMessage, shouldAnimate } from "./companion";
import { defaultData } from "./defaults";

describe("companion accuracy and mute behaviour", () => {
  it("derives visible text from real tasks", () => {
    const data = structuredClone(defaultData);
    const message = companionMessage(data, "2026-07-28");
    expect(message.text).toContain(data.tasks[0]!.title);
  });

  it("respects text-only mode, explicit mute, and quiet hours", () => {
    const data = structuredClone(defaultData);
    expect(canSpeak(data, new Date("2026-07-28T12:00:00"))).toBe(false);
    data.companion.voiceMode = "brief";
    data.companion.quietStart = "22:00";
    data.companion.quietEnd = "07:00";
    expect(canSpeak(data, new Date("2026-07-28T23:00:00"))).toBe(false);
    expect(canSpeak(data, new Date("2026-07-28T12:00:00"))).toBe(true);
  });

  it("stops motion for either app or operating-system reduced-motion settings", () => {
    const data = structuredClone(defaultData);
    expect(shouldAnimate(data, false)).toBe(true);
    data.companion.reducedMotion = true;
    expect(shouldAnimate(data, false)).toBe(false);
    data.companion.reducedMotion = false;
    expect(shouldAnimate(data, true)).toBe(false);
  });
});
