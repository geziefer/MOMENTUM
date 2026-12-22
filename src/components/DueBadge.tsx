import { describeDueDate, urgencyOf } from "../domain/actions";
import type { Action } from "../domain/types";

export function DueBadge({ action, today }: { action: Action; today: string }) {
  return (
    <span className={`badge badge-${urgencyOf(action, today)}`}>
      {describeDueDate(action.dueDate, today)}
    </span>
  );
}
