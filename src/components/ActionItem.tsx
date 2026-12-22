import type { Action } from "../domain/types";
import { DueBadge } from "./DueBadge";

interface ActionItemProps {
  action: Action;
  company: string;
  today: string;
  onToggle: (id: string) => void;
}

export function ActionItem({ action, company, today, onToggle }: ActionItemProps) {
  return (
    <li>
      <label className={action.done ? "action action-done" : "action"}>
        <input type="checkbox" checked={action.done} onChange={() => onToggle(action.id)} />
        <span className="action-text">
          <span className="action-title">{action.title}</span>
          <span className="subtitle">{company}</span>
        </span>
        {!action.done && <DueBadge action={action} today={today} />}
      </label>
    </li>
  );
}
