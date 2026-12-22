import { openActions } from "../domain/actions";
import { formatDate, formatMoney, formatStage } from "../domain/format";
import {
  nextStage,
  previousStage,
  type MoveTarget,
  type OpenOpportunity,
} from "../domain/pipeline";
import type { Action } from "../domain/types";
import { DueBadge } from "./DueBadge";

interface OpportunityCardProps {
  opportunity: OpenOpportunity;
  /** The actions of this opportunity only. */
  actions: Action[];
  today: string;
  onMove: (id: string, target: MoveTarget) => void;
}

export function OpportunityCard({ opportunity, actions, today, onMove }: OpportunityCardProps) {
  const { id, stage, company, title, value, owner, closeDate, lastContact } = opportunity;
  const open = openActions(actions);
  const previous = previousStage(stage);
  const next = nextStage(stage);

  return (
    <article className="opportunity" aria-label={company}>
      <h4>{company}</h4>
      <p className="subtitle">{title}</p>
      <p className="opportunity-value">{formatMoney(value)}</p>
      <dl className="opportunity-facts">
        <div>
          <dt>Owner</dt>
          <dd>{owner}</dd>
        </div>
        <div>
          <dt>Expected close</dt>
          <dd>{formatDate(closeDate)}</dd>
        </div>
        <div>
          <dt>Last contact</dt>
          <dd>{formatDate(lastContact)}</dd>
        </div>
      </dl>
      {open.length === 0 ? (
        <p className="opportunity-actions subtitle">No next action</p>
      ) : (
        <ul className="opportunity-actions" aria-label={`Actions for ${company}`}>
          {open.map((action) => (
            <li key={action.id}>
              <span>{action.title}</span> <DueBadge action={action} today={today} />
            </li>
          ))}
        </ul>
      )}
      <div className="opportunity-moves">
        {previous && (
          <button type="button" className="button" onClick={() => onMove(id, previous)}>
            Back to {formatStage(previous)}
          </button>
        )}
        <button type="button" className="button" onClick={() => onMove(id, next)}>
          {next === "won" ? "Mark as won" : `Move to ${formatStage(next)}`}
        </button>
      </div>
    </article>
  );
}
