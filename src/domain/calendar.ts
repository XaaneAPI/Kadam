import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type { CalendarEvent } from "./types";

export function occursOn(event: CalendarEvent, date: string): boolean {
  const startDate = event.startsAt.slice(0, 10);
  if (date < startDate) return false;
  if (!event.recurrence || event.recurrence === "none") return date === startDate;
  const days = differenceInCalendarDays(
    parseISO(`${date}T12:00:00`),
    parseISO(`${startDate}T12:00:00`)
  );
  return event.recurrence === "daily" ? days >= 0 : days >= 0 && days % 7 === 0;
}

export function eventsForDate(events: CalendarEvent[], date: string): CalendarEvent[] {
  return events
    .filter((event) => occursOn(event, date))
    .sort((left, right) => left.startsAt.localeCompare(right.startsAt));
}

export function eventTime(event: CalendarEvent): string {
  if (event.allDay) return "All day";
  return `${format(parseISO(event.startsAt), "HH:mm")}–${format(parseISO(event.endsAt), "HH:mm")}`;
}

export function missedReminderEvents(events: CalendarEvent[], now: Date): CalendarEvent[] {
  return events.filter((event) => {
    if (event.recurrence && event.recurrence !== "none") return false;
    const starts = parseISO(event.startsAt).getTime();
    const reminder = (event.reminderMinutes ?? 0) * 60_000;
    return starts - reminder < now.getTime() && starts > now.getTime() - 24 * 60 * 60_000;
  });
}
