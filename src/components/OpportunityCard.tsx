import { openActions } from "../domain/actions";
import { formatDate, formatMoney } from "../domain/format";
import type { Action, Opportunity } from "../domain/types";
import { DueBadge } from "./DueBadge";

interface OpportunityCardProps {
  opportunity: Opportunity;
  /** The actions of this opportunity only. */
  actions: Action[];
  today: string;
  dragged: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}

export function OpportunityCard({
  opportunity,
  actions,
  today,
  dragged,
  onDragStart,
  onDragEnd,
}: OpportunityCardProps) {
  const { id, stage, company, title, value, owner, closeDate, lastContact } = opportunity;
  const open = openActions(actions);

  return (
    <article
      className={dragged ? "opportunity opportunity-dragged" : "opportunity"}
      aria-label={company}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        // Firefox needs data to start a drag. A custom type cannot be dropped into text fields.
        event.dataTransfer.setData("application/x-momentum-deal", id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <h4>{company}</h4>
      <p className="subtitle">{title}</p>
      <p className="opportunity-value">{formatMoney(value)}</p>
      <dl className="opportunity-facts">
        <div>
          <dt>Owner</dt>
          <dd>{owner}</dd>
        </div>
        <div>
          <dt>{stage === "won" ? "Closed" : "Expected close"}</dt>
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
    </article>
  );
}
