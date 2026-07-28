import { describe, expect, it } from "vitest";
import { nextMasteryState } from "./mastery";

describe("mastery transitions", () => {
  it("introduces a new topic but does not skip ahead", () => {
    expect(nextMasteryState("not_started", [])).toBe("introduced");
  });

  it("requires guided practice evidence", () => {
    expect(nextMasteryState("introduced", [])).toBe("introduced");
    expect(
      nextMasteryState("introduced", [{ kind: "guided_practice", passed: true, recordedAt: "now" }])
    ).toBe("practised_guided");
  });

  it("does not count failed evidence as practice", () => {
    expect(
      nextMasteryState("introduced", [
        { kind: "guided_practice", passed: false, recordedAt: "now" }
      ])
    ).toBe("introduced");
  });

  it("moves one step per session, so a single long session cannot skip levels", () => {
    const evidence = [
      { kind: "guided_practice" as const, passed: true, recordedAt: "now" },
      { kind: "independent_exercise" as const, passed: true, recordedAt: "now" }
    ];
    const afterFirst = nextMasteryState("introduced", evidence);
    expect(afterFirst).toBe("practised_guided");
    expect(nextMasteryState(afterFirst, evidence)).toBe("solved_independently");
  });

  it("requires delayed review before retained", () => {
    expect(
      nextMasteryState("solved_independently", [
        { kind: "independent_exercise", passed: true, recordedAt: "now" }
      ])
    ).toBe("solved_independently");
    expect(
      nextMasteryState("solved_independently", [
        { kind: "delayed_review", passed: true, recordedAt: "later" }
      ])
    ).toBe("retained");
  });
});
