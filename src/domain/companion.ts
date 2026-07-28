import { differenceInCalendarDays, parseISO } from "date-fns";
import type { AppData, CompanionState } from "./types";

export interface CompanionMessage {
  state: CompanionState;
  text: string;
  priority: number;
}

export function companionMessage(data: AppData, today: string): CompanionMessage {
  if (!navigator.onLine)
    return { state: "offline", text: "You are offline. Your plan still works.", priority: 100 };
  if (data.companion.mutedUntil && new Date(data.companion.mutedUntil).getTime() > Date.now())
    return {
      state: "muted",
      text: "Voice is muted. I will keep updates visible here.",
      priority: 95
    };
  const overdue = data.tasks.filter(
    (task) =>
      task.dueDate && task.dueDate < today && !["completed", "cancelled"].includes(task.status)
  );
  if (overdue.length)
    return {
      state: "overdue_work",
      text: `${overdue.length} overdue ${overdue.length === 1 ? "task needs" : "tasks need"} a decision. Nothing has been hidden.`,
      priority: 90
    };
  const upcoming = data.tasks
    .filter((task) => task.dueDate && !["completed", "cancelled"].includes(task.status))
    .map((task) => ({
      task,
      days: differenceInCalendarDays(parseISO(task.dueDate!), parseISO(today))
    }))
    .filter((item) => item.days >= 0 && item.days <= 7)
    .sort((a, b) => a.days - b.days)[0];
  if (upcoming)
    return {
      state: "deadline_approaching",
      text: `${upcoming.task.title} is due ${upcoming.days === 0 ? "today" : `in ${upcoming.days} days`}.`,
      priority: 80
    };
  const remaining = data.tasks.filter(
    (task) => !["completed", "cancelled", "blocked"].includes(task.status)
  );
  if (remaining.length)
    return {
      state: "greeting",
      text: `You have ${remaining.length} ${remaining.length === 1 ? "task" : "tasks"} remaining. Your next task is ${remaining[0]!.title}.`,
      priority: 50
    };
  return {
    state: "resting",
    text: "Your current work is clear. It is okay to rest.",
    priority: 20
  };
}

export function canSpeak(data: AppData, now = new Date()): boolean {
  if (!data.companion.enabled || data.companion.voiceMode === "text_only") return false;
  if (data.companion.mutedUntil && new Date(data.companion.mutedUntil) > now) return false;
  const minutes = now.getHours() * 60 + now.getMinutes();
  const parse = (value: string) => {
    const [hours = 0, mins = 0] = value.split(":").map(Number);
    return hours * 60 + mins;
  };
  const start = parse(data.companion.quietStart);
  const end = parse(data.companion.quietEnd);
  const quiet = start > end ? minutes >= start || minutes < end : minutes >= start && minutes < end;
  return !quiet;
}

export function shouldAnimate(data: AppData, systemPrefersReducedMotion: boolean): boolean {
  return data.companion.enabled && !data.companion.reducedMotion && !systemPrefersReducedMotion;
}
