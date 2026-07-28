import { useEffect, useState } from "react";

/**
 * The device clock, treated as the source of truth.
 *
 * Dates must be formatted in the device's own timezone. `toISOString()` returns UTC,
 * so in India (UTC+05:30) every moment between midnight and 05:30 reports the
 * previous day — a student revising at 1am would see yesterday's plan, and their
 * focus session would be recorded against the wrong date.
 */

/** Today's date in the device's timezone, as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

/** Formats a date as YYYY-MM-DD using local calendar fields, never UTC. */
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** The device's IANA timezone, for display and for explaining scheduling. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "local time";
  } catch {
    return "local time";
  }
}

/** Milliseconds until the device's next local midnight. */
export function millisecondsUntilMidnight(now: Date = new Date()): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(1000, midnight.getTime() - now.getTime());
}

/**
 * Today's date, kept in step with the device.
 *
 * Re-renders when the day rolls over while the app is open, when the device wakes
 * from sleep, and when the operating system's clock or timezone is changed — all of
 * which happen on a phone and would otherwise leave a stale date on screen until the
 * student restarted the app.
 */
export function useToday(): string {
  const [today, setToday] = useState(todayIso);

  useEffect(() => {
    let timer: number;

    const sync = () => {
      const current = todayIso();
      setToday((previous) => (previous === current ? previous : current));
      // Re-arm for the next local midnight rather than polling on an interval.
      timer = window.setTimeout(sync, millisecondsUntilMidnight());
    };

    timer = window.setTimeout(sync, millisecondsUntilMidnight());

    // Returning from sleep or a background tab can skip the timer entirely.
    const onWake = () => {
      if (document.visibilityState === "visible") sync();
    };
    document.addEventListener("visibilitychange", onWake);
    window.addEventListener("focus", onWake);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onWake);
      window.removeEventListener("focus", onWake);
    };
  }, []);

  return today;
}
