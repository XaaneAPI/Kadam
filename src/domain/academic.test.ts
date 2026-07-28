import { describe, expect, it } from "vitest";
import {
  attendancePercent,
  calculateCgpa,
  calculateSgpa,
  classesNeededForTarget,
  safeAbsences
} from "./academic";
import { defaultData } from "./defaults";

describe("academic calculations", () => {
  it("calculates attendance, safe absences, and recovery classes", () => {
    const record = { id: "a", subjectId: "s", attended: 18, total: 20, targetPercent: 75 };
    expect(attendancePercent(record)).toBe(90);
    expect(safeAbsences(record)).toBe(4);
    expect(classesNeededForTarget({ ...record, attended: 12 })).toBe(12);
  });

  it("uses configurable rules and credit weighting for SGPA and CGPA", () => {
    const marks = [
      { id: "1", subjectId: "a", internal: 30, external: 55, maximum: 100, credits: 4 },
      { id: "2", subjectId: "b", internal: 25, external: 40, maximum: 100, credits: 2 }
    ];
    expect(calculateSgpa(marks, defaultData.gradeRules)).toBe(8.33);
    expect(
      calculateCgpa([
        { sgpa: 8, credits: 20 },
        { sgpa: 9, credits: 24 }
      ])
    ).toBe(8.55);
  });
});
