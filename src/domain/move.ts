import { formatDate, formatStage } from "./format";
import type { BoardStage, Opportunity, StageMove } from "./types";

/** A copy of the opportunity as it is after it was moved to another stage today. */
export function moveOpportunity(
  opportunity: Opportunity,
  to: BoardStage,
  comment: string,
  today: string,
): Opportunity {
  return {
    ...opportunity,
    stage: to,
    lastContact: today,
    closeDate: to === "won" ? today : opportunity.closeDate,
    lastMove: { from: opportunity.stage, to, date: today, comment: comment.trim() },
  };
}

/** What a move will change, one line for each change. */
export function describeChanges(opportunity: Opportunity, to: BoardStage, today: string): string[] {
  const moved = moveOpportunity(opportunity, to, "", today);
  const changes = [`Stage: ${formatStage(opportunity.stage)} → ${formatStage(moved.stage)}`];
  const dates = [
    ["Last contact", opportunity.lastContact, moved.lastContact],
    ["Close date", opportunity.closeDate, moved.closeDate],
  ] as const;
  for (const [label, before, after] of dates) {
    if (before !== after) changes.push(`${label}: ${formatDate(before)} → ${formatDate(after)}`);
  }
  return changes;
}

export function describeMove({ from, to, date, comment }: StageMove): string {
  return `${formatStage(from)} to ${formatStage(to)}, ${formatDate(date)}: ${comment}`;
}
