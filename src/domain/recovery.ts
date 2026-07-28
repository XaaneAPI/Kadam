import type { Holiday, StudyTask } from "./types";

export interface RecoveryDay {
  date: string;
  addedMinutes: number;
  tasks: { taskId: string; title: string; minutes: number }[];
}

export interface RecoveryProposal {
  displacedMinutes: number;
  days: RecoveryDay[];
  postponed: StudyTask[];
  unresolvedMinutes: number;
}

export function proposeRecovery(
  displaced: StudyTask[],
  futureDates: string[],
  normalCapacity: number,
  maxAdditionalPerDay: number,
  holidays: Holiday[]
): RecoveryProposal {
  const holidayDates = new Set(holidays.filter((h) => h.minutesAvailable === 0).map((h) => h.date));
  const days = futureDates
    .filter((date) => !holidayDates.has(date))
    .map((date) => ({ date, addedMinutes: 0, tasks: [] as RecoveryDay["tasks"] }));
  const ordered = [...displaced].sort(
    (a, b) => Number(a.optional) - Number(b.optional) || b.priority - a.priority
  );
  const postponed: StudyTask[] = [];
  let unresolvedMinutes = 0;

  for (const task of ordered) {
    let remaining = task.estimateMinutes;
    for (const day of days) {
      const room = Math.max(0, maxAdditionalPerDay - day.addedMinutes);
      if (!room) continue;
      const minutes = task.splittable
        ? Math.min(room, remaining)
        : remaining <= room
          ? remaining
          : 0;
      if (!minutes) continue;
      day.tasks.push({ taskId: task.id, title: task.title, minutes });
      day.addedMinutes += minutes;
      remaining -= minutes;
      if (remaining === 0) break;
    }
    if (remaining > 0) {
      if (task.optional) postponed.push(task);
      else unresolvedMinutes += remaining;
    }
  }

  void normalCapacity;
  return {
    displacedMinutes: displaced.reduce((sum, task) => sum + task.estimateMinutes, 0),
    days: days.filter((day) => day.addedMinutes > 0),
    postponed,
    unresolvedMinutes
  };
}
