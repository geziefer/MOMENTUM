import { useId, type DragEvent } from "react";
import { formatCount, formatMoney, formatStage, formatStageMeaning } from "../domain/format";
import type { StageGroup } from "../domain/pipeline";
import type { Action } from "../domain/types";
import { OpportunityCard } from "./OpportunityCard";

interface StageColumnProps {
  group: StageGroup;
  /** Value of the largest stage, which gets a bar of full width. */
  largestValue: number;
  actions: Action[];
  today: string;
  draggedId: string | null;
  /** Whether the dragged deal can be dropped here. */
  accepts: boolean;
  highlighted: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onDrop: () => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
}

export function StageColumn({
  group,
  largestValue,
  actions,
  today,
  draggedId,
  accepts,
  highlighted,
  onEnter,
  onLeave,
  onDrop,
  onDragStart,
  onDragEnd,
}: StageColumnProps) {
  const headingId = useId();
  const { stage, opportunities, value } = group;
  const share = largestValue > 0 ? (value / largestValue) * 100 : 0;

  function handleDragOver(event: DragEvent) {
    if (!accepts) return;
    event.preventDefault();
    onEnter();
  }

  return (
    <section
      className={highlighted ? "stage stage-target" : "stage"}
      aria-labelledby={headingId}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={(event) => {
        // Moving onto a tile inside the column is not leaving it.
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onLeave();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop();
      }}
    >
      <header className="stage-header">
        <h3 id={headingId}>{formatStage(stage)}</h3>
        <span className="stage-count">{formatCount(opportunities.length, "deal")}</span>
        <span className="stage-meaning subtitle">{formatStageMeaning(stage)}</span>
        <span className="stage-total">
          {highlighted && <span className="stage-hint">Drop here</span>}
          <span className="stage-value">{formatMoney(value)}</span>
        </span>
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
                dragged={opportunity.id === draggedId}
                onDragStart={() => onDragStart(opportunity.id)}
                onDragEnd={onDragEnd}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
