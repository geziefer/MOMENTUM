import { useId } from "react";
import { formatMoney, formatStage } from "../domain/format";
import type { MoveTarget, StageGroup } from "../domain/pipeline";
import type { Action } from "../domain/types";
import { OpportunityCard } from "./OpportunityCard";

interface StageColumnProps {
  group: StageGroup;
  /** Value of the largest stage, which gets a bar of full width. */
  largestValue: number;
  actions: Action[];
  today: string;
  onMove: (id: string, target: MoveTarget) => void;
}

export function StageColumn({ group, largestValue, actions, today, onMove }: StageColumnProps) {
  const headingId = useId();
  const { stage, opportunities, value } = group;
  const share = largestValue > 0 ? (value / largestValue) * 100 : 0;

  return (
    <section className="stage" aria-labelledby={headingId}>
      <header className="stage-header">
        <h3 id={headingId}>{formatStage(stage)}</h3>
        <span className="stage-count">{opportunities.length}</span>
        <span className="stage-value">{formatMoney(value)}</span>
        <span className="stage-track" aria-hidden="true">
          <span className="stage-bar" style={{ width: `${share}%` }} />
        </span>
      </header>
      {opportunities.length === 0 ? (
        <p className="empty">Nothing in this stage.</p>
      ) : (
        <ul className="stage-list">
          {opportunities.map((opportunity) => (
            <li key={opportunity.id}>
              <OpportunityCard
                opportunity={opportunity}
                actions={actions.filter(({ opportunityId }) => opportunityId === opportunity.id)}
                today={today}
                onMove={onMove}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
