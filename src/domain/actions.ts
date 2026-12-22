import { daysBetween } from "./dates";
import { formatCount, formatDate } from "./format";
import type { Action } from "./types";

export type Urgency = "overdue" | "today" | "upcoming";

/** Actions that are not done, the most urgent first. */
export function openActions(actions: Action[]): Action[] {
  return actions.filter(({ done }) => !done).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function completedActions(actions: Action[]): Action[] {
  return actions.filter(({ done }) => done);
}

export function urgencyOf(action: Action, today: string): Urgency {
  if (action.dueDate < today) return "overdue";
  return action.dueDate === today ? "today" : "upcoming";
}

/** When an action is due, in words: "2 days overdue", "Today", "Tomorrow" or "14 Jan". */
export function describeDueDate(dueDate: string, today: string): string {
  const days = daysBetween(today, dueDate);
  if (days < 0) return `${formatCount(-days, "day")} overdue`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return formatDate(dueDate);
}

/** Returns a copy of the list in which one action is switched between open and done. */
export function toggleAction(actions: Action[], id: string): Action[] {
  return actions.map((action) => (action.id === id ? { ...action, done: !action.done } : action));
}
