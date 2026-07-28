export type PerformanceBand =
  | "Foundation support required"
  | "Developing"
  | "Progressing"
  | "Strong"
  | "Excellent"
  | "Mastery attempt passed";

export function performanceBand(score: number, total: number): PerformanceBand {
  const percent = total > 0 ? Math.max(0, Math.min(100, (score / total) * 100)) : 0;
  if (percent === 100) return "Mastery attempt passed";
  if (percent >= 90) return "Excellent";
  if (percent >= 80) return "Strong";
  if (percent >= 60) return "Progressing";
  if (percent >= 40) return "Developing";
  return "Foundation support required";
}
