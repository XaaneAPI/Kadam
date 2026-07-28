import { differenceInCalendarDays, parseISO } from "date-fns";
import type { DailyPlan, PlanItem, StudyTask } from "./types";

export interface PlanningInput {
  date: string;
  tasks: StudyTask[];
  capacityMinutes: number;
  hardMaximumMinutes: number;
  weakTopicIds?: string[];
}

export function priorityScore(task: StudyTask, date: string, weakTopics: string[] = []): number {
  const days = task.dueDate ? differenceInCalendarDays(parseISO(task.dueDate), parseISO(date)) : 30;
  const urgency = days < 0 ? 50 : days === 0 ? 40 : Math.max(0, 24 - days * 3);
  const overdue = days < 0 ? Math.abs(days) * 5 : 0;
  const weakness = task.topicId && weakTopics.includes(task.topicId) ? 8 : 0;
  const optionality = task.optional ? 7 : 0;
  return urgency + overdue + task.priority * 5 + task.importance * 4 + weakness - optionality;
}

/**
 * A task is only considered for a day when the student has not completed, cancelled,
 * or blocked it, and has not rescheduled it to a later date.
 */
export function isAvailableOn(task: StudyTask, date: string): boolean {
  if (task.status === "completed" || task.status === "cancelled" || task.status === "blocked") {
    return false;
  }
  return !task.deferredUntil || task.deferredUntil <= date;
}

export function explainSelection(task: StudyTask, date: string): string {
  if (task.dueDate) {
    const days = differenceInCalendarDays(parseISO(task.dueDate), parseISO(date));
    if (days < 0) return `Overdue by ${Math.abs(days)} day${days === -1 ? "" : "s"}`;
    if (days === 0) return "Due today";
    if (days <= 3) return `Due in ${days} day${days === 1 ? "" : "s"}`;
  }
  if (task.kind === "revision") return "A short review helps you remember this topic";
  if (task.optional) return "Included because there is room in today’s plan";
  return "This builds a useful foundation for later work";
}

export function generatePlan(input: PlanningInput): DailyPlan {
  const postponed = input.tasks.filter(
    (task) =>
      !isAvailableOn(task, input.date) && task.status !== "completed" && task.status !== "cancelled"
  );

  const candidates = input.tasks
    .filter((task) => isAvailableOn(task, input.date))
    .map((task) => ({
      ...task,
      score: priorityScore(task, input.date, input.weakTopicIds),
      scheduledMinutes: task.estimateMinutes,
      reason: explainSelection(task, input.date)
    }))
    .sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt));

  const items: PlanItem[] = [];
  const deferred: StudyTask[] = [];
  let used = 0;

  for (const task of candidates) {
    const remaining = input.capacityMinutes - used;
    if (task.estimateMinutes <= remaining) {
      items.push(task);
      used += task.estimateMinutes;
    } else if (task.splittable && remaining >= 15 && !task.optional) {
      items.push({ ...task, scheduledMinutes: remaining });
      used += remaining;
    } else {
      deferred.push(task);
    }
  }

  const requiredMinutes = candidates
    .filter((task) => !task.optional && task.dueDate && task.dueDate <= input.date)
    .reduce((sum, task) => sum + task.estimateMinutes, 0);

  return {
    date: input.date,
    items,
    totalMinutes: used,
    capacityMinutes: input.capacityMinutes,
    deferred,
    postponed,
    overloaded: requiredMinutes > input.hardMaximumMinutes
  };
}
