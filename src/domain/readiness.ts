import type { ReadinessRequirement } from "./types";

export const readinessLevels = [
  "Foundation",
  "Guided learner",
  "Project ready",
  "Internship preparation ready",
  "Application ready",
  "Interview ready"
] as const;

export function calculateReadiness(requirements: ReadinessRequirement[]) {
  const met = requirements.filter((requirement) => requirement.met).length;
  const percentage = requirements.length ? Math.round((met / requirements.length) * 100) : 0;
  const levelIndex =
    percentage >= 90
      ? 5
      : percentage >= 75
        ? 4
        : percentage >= 55
          ? 3
          : percentage >= 35
            ? 2
            : percentage >= 15
              ? 1
              : 0;
  return {
    level: readinessLevels[levelIndex],
    percentage,
    met,
    total: requirements.length,
    blockers: requirements.filter((requirement) => !requirement.met),
    nextActions: requirements.filter((requirement) => !requirement.met).slice(0, 3)
  };
}
