import { useId, type DragEvent } from "react";
import { describeStage, formatCount, formatMoney, formatStage } from "../domain/format";
import type { StageGroup } from "../domain/pipeline";
import type { Action, BoardStage } from "../domain/types";
import { OpportunityCard } from "./OpportunityCard";

export interface DraggedDeal {
  id: string;
  /** The column the deal is dragged from. */
  stage: BoardStage;
}

interface StageColumnProps {
  group: StageGroup;
  /** Value of the largest stage, which gets a bar of full width. */
  largestValue: number;
  actions: Action[];
  today: string;
  /** The deal being dragged on the board, if any. */
  dragged: DraggedDeal | null;
  /** Whether a dragged deal is over this column. */
  highlighted: boolean;
  onDragStart: (deal: DraggedDeal) => void;
  onDragEnd: () => void;
  onEnter: () => void;
  onLeave: () => void;
  onDrop: (id: string) => void;
}

export function StageColumn({
  group,
  largestValue,
  actions,
  today,
  dragged,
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
  const incoming = dragged !== null && dragged.stage !== stage ? dragged : null;

  // Cancelling the event is what allows the drop.
  function handleDragOver(event: DragEvent) {
    if (!incoming) return;
    event.preventDefault();
    onEnter();
  }

  function handleDragLeave(event: DragEvent) {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    onLeave();
  }

  function handleDrop(event: DragEvent) {
    if (!incoming) return;
    event.preventDefault();
    onDrop(incoming.id);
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
        <p className="subtitle stage-description">{describeStage(stage)}</p>
        <span className="stage-count">{formatCount(opportunities.length, "deal")}</span>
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
                dragged={dragged?.id === opportunity.id}
                onDragStart={() => onDragStart({ id: opportunity.id, stage })}
                onDragEnd={onDragEnd}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
