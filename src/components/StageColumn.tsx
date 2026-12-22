import { useId, useRef, type DragEvent } from "react";
import { formatMoney, formatStage, formatStageMeaning } from "../domain/format";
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
  /** Whether the dragged tile comes from another column and can be dropped here. */
  accepts: boolean;
  highlighted: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onHover: () => void;
  onLeave: () => void;
  onDrop: () => void;
}

export function StageColumn({
  group,
  largestValue,
  actions,
  today,
  draggedId,
  accepts,
  highlighted,
  onDragStart,
  onDragEnd,
  onHover,
  onLeave,
  onDrop,
}: StageColumnProps) {
  const headingId = useId();
  const entered = useRef<EventTarget | null>(null);
  const { stage, opportunities, value } = group;
  const share = largestValue > 0 ? (value / largestValue) * 100 : 0;

  function handleDragOver(event: DragEvent) {
    entered.current = event.target;
    onHover();
    if (accepts) event.preventDefault();
  }

  // Moving to a child enters it before the old element is left. Only leaving the
  // element entered last means that the pointer has left the column.
  function handleDragLeave(event: DragEvent) {
    if (event.target === entered.current) onLeave();
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    onDrop();
  }

  return (
    <section
      className={highlighted ? "stage stage-over" : "stage"}
      aria-labelledby={headingId}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {highlighted && <p className="stage-drop-hint">Drop here</p>}
      <header className="stage-header">
        <h3 id={headingId}>{formatStage(stage)}</h3>
        <span className="stage-count">{opportunities.length}</span>
        <span className="stage-value">{formatMoney(value)}</span>
        <p className="subtitle">{formatStageMeaning(stage)}</p>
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
