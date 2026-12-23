import { useState } from "react";
import { groupByStage } from "../domain/pipeline";
import type { Action, BoardStage, Opportunity } from "../domain/types";
import { Card } from "./Card";
import { StageColumn } from "./StageColumn";

interface PipelineBoardProps {
  opportunities: Opportunity[];
  actions: Action[];
  today: string;
  /** A tile was dropped on the column of another stage. */
  onMove: (id: string, stage: BoardStage) => void;
}

export function PipelineBoard({ opportunities, actions, today, onMove }: PipelineBoardProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [targetStage, setTargetStage] = useState<BoardStage | null>(null);
  const groups = groupByStage(opportunities, today);
  const largestValue = Math.max(...groups.map(({ value }) => value));
  const dragged = opportunities.find(({ id }) => id === draggedId);

  function endDrag() {
    setDraggedId(null);
    setTargetStage(null);
  }

  return (
    <Card title="Leads and opportunities" note="By stage, largest first">
      <div className="board">
        {groups.map((group) => (
          <StageColumn
            key={group.stage}
            group={group}
            largestValue={largestValue}
            actions={actions}
            today={today}
            draggedId={draggedId}
            acceptsDrop={dragged !== undefined && dragged.stage !== group.stage}
            highlighted={targetStage === group.stage}
            onDragStart={setDraggedId}
            onDragEnd={endDrag}
            onEnter={() => setTargetStage(group.stage)}
            onLeave={() => setTargetStage((current) => (current === group.stage ? null : current))}
            onDrop={() => {
              endDrag();
              if (draggedId !== null) onMove(draggedId, group.stage);
            }}
          />
        ))}
      </div>
    </Card>
  );
}
