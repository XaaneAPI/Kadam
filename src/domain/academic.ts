import type { AttendanceRecord, CourseMark, GradeRule } from "./types";

export function attendancePercent(record: Pick<AttendanceRecord, "attended" | "total">): number {
  if (record.total <= 0) return 0;
  return Math.round((record.attended / record.total) * 10000) / 100;
}

export function safeAbsences(record: AttendanceRecord): number {
  if (record.total <= 0 || record.targetPercent <= 0) return 0;
  let absences = 0;
  while (
    (record.attended / (record.total + absences + 1)) * 100 >= record.targetPercent &&
    absences < 1000
  ) {
    absences += 1;
  }
  return absences;
}

export function classesNeededForTarget(record: AttendanceRecord): number {
  if (record.targetPercent >= 100)
    return record.attended >= record.total ? 0 : Number.POSITIVE_INFINITY;
  let needed = 0;
  while (
    ((record.attended + needed) / (record.total + needed)) * 100 < record.targetPercent &&
    needed < 10000
  ) {
    needed += 1;
  }
  return needed;
}

export function gradeFor(mark: CourseMark, rules: GradeRule[]) {
  const percentage = mark.maximum > 0 ? ((mark.internal + mark.external) / mark.maximum) * 100 : 0;
  const sorted = [...rules].sort((a, b) => b.minimumPercent - a.minimumPercent);
  const rule = sorted.find((item) => percentage >= item.minimumPercent) ?? {
    letter: "F",
    points: 0,
    minimumPercent: 0
  };
  return {
    percentage: Math.round(percentage * 100) / 100,
    letter: rule.letter,
    points: rule.points
  };
}

export function calculateSgpa(marks: CourseMark[], rules: GradeRule[]): number {
  const credits = marks.reduce((sum, mark) => sum + Math.max(0, mark.credits), 0);
  if (!credits) return 0;
  const weighted = marks.reduce(
    (sum, mark) => sum + gradeFor(mark, rules).points * Math.max(0, mark.credits),
    0
  );
  return Math.round((weighted / credits) * 100) / 100;
}

export function calculateCgpa(semesters: { sgpa: number; credits: number }[]): number {
  const credits = semesters.reduce((sum, semester) => sum + Math.max(0, semester.credits), 0);
  if (!credits) return 0;
  return (
    Math.round(
      (semesters.reduce((sum, semester) => sum + semester.sgpa * Math.max(0, semester.credits), 0) /
        credits) *
        100
    ) / 100
  );
}
