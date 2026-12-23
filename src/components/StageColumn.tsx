import { useId, type DragEvent } from "react";
import { formatMoney, formatStage } from "../domain/format";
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
  /** A tile of another stage is being dragged. */
  acceptsDrop: boolean;
  highlighted: boolean;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onEnter: () => void;
  onLeave: () => void;
  onDrop: () => void;
}

export function StageColumn({
  group,
  largestValue,
  actions,
  today,
  draggedId,
  acceptsDrop,
  highlighted,
  onDragStart,
  onDragEnd,
  onEnter,
  onLeave,
  onDrop,
}: StageColumnProps) {
  const headingId = useId();
  const { stage, opportunities, value } = group;
  const share = largestValue > 0 ? (value / largestValue) * 100 : 0;

  function handleDragOver(event: DragEvent) {
    if (!acceptsDrop) return;
    event.preventDefault();
    onEnter();
  }

  function handleDragLeave(event: DragEvent) {
    // Moving onto a tile inside the column does not leave it.
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    onLeave();
  }

  function handleDrop(event: DragEvent) {
    if (!acceptsDrop) return;
    event.preventDefault();
    onDrop();
  }

  return (
    <section
      className={highlighted ? "stage stage-target" : "stage"}
      aria-labelledby={headingId}
      onDragEnter={handleDragOver}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {highlighted && <span className="badge stage-drop-hint">Drop here</span>}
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
