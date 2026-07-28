import type { AiEntitlement } from "./types";

export interface QuotaDecision {
  allowed: boolean;
  reason?: "disabled" | "daily_limit" | "monthly_limit" | "insufficient_units";
}

export function canConsume(entitlement: AiEntitlement, units: number): QuotaDecision {
  if (entitlement.mode === "disabled") return { allowed: false, reason: "disabled" };
  if (units <= 0) return { allowed: true };
  if (entitlement.usedToday + units > entitlement.dailyLimit)
    return { allowed: false, reason: "daily_limit" };
  if (entitlement.usedThisMonth + units > entitlement.monthlyLimit)
    return { allowed: false, reason: "monthly_limit" };
  if (entitlement.mode !== "monthly_pass" && entitlement.remainingUnits < units)
    return { allowed: false, reason: "insufficient_units" };
  return { allowed: true };
}

export function consume(entitlement: AiEntitlement, units: number): AiEntitlement {
  const decision = canConsume(entitlement, units);
  if (!decision.allowed) return entitlement;
  return {
    ...entitlement,
    remainingUnits:
      entitlement.mode === "monthly_pass"
        ? entitlement.remainingUnits
        : Math.max(0, entitlement.remainingUnits - units),
    usedToday: entitlement.usedToday + units,
    usedThisMonth: entitlement.usedThisMonth + units
  };
}
