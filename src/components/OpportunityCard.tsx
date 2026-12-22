import { openActions } from "../domain/actions";
import { formatDate, formatMoney } from "../domain/format";
import type { Action, Opportunity } from "../domain/types";
import { DueBadge } from "./DueBadge";

interface OpportunityCardProps {
  opportunity: Opportunity;
  /** The actions of this opportunity only. */
  actions: Action[];
  today: string;
}

export function OpportunityCard({ opportunity, actions, today }: OpportunityCardProps) {
  const { company, title, value, owner, closeDate, lastContact } = opportunity;
  const open = openActions(actions);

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
    </article>
  );
}
