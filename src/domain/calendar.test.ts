import { describe, expect, it } from "vitest";
import type { CalendarEvent } from "./types";
import { eventsForDate, missedReminderEvents, occursOn } from "./calendar";

const weekly: CalendarEvent = {
  id: "weekly",
  title: "Networks class",
  kind: "class",
  startsAt: "2026-07-27T10:00:00",
  endsAt: "2026-07-27T11:00:00",
  allDay: false,
  recurrence: "weekly",
  reminderMinutes: 10
};

describe("calendar recurrence and recovery", () => {
  it("expands daily and weekly events without duplicating stored events", () => {
    expect(occursOn(weekly, "2026-08-03")).toBe(true);
    expect(occursOn(weekly, "2026-08-04")).toBe(false);
    expect(eventsForDate([weekly], "2026-08-03")).toHaveLength(1);
  });

  it("identifies reminders missed during a recent shutdown", () => {
    const event = {
      ...weekly,
      recurrence: "none" as const,
      startsAt: "2026-07-28T10:00:00",
      endsAt: "2026-07-28T11:00:00"
    };
    expect(missedReminderEvents([event], new Date("2026-07-28T10:30:00"))).toEqual([event]);
    expect(missedReminderEvents([event], new Date("2026-07-30T10:30:00"))).toEqual([]);
  });
});
