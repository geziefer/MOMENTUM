import { useState } from "react";
import { groupByStage } from "../domain/pipeline";
import type { Action, BoardStage, Opportunity } from "../domain/types";
import { Card } from "./Card";
import { StageColumn } from "./StageColumn";

interface PipelineBoardProps {
  opportunities: Opportunity[];
  actions: Action[];
  today: string;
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
        {groups.map((group) => {
          const { stage } = group;
          // Only a deal from another column can be dropped here, not files or text.
          const accepts = dragged !== undefined && dragged.stage !== stage;
          return (
            <StageColumn
              key={stage}
              group={group}
              largestValue={largestValue}
              actions={actions}
              today={today}
              draggedId={draggedId}
              accepts={accepts}
              highlighted={targetStage === stage}
              onEnter={() => setTargetStage(stage)}
              // The next column may already be the target, which must stay.
              onLeave={() => setTargetStage((current) => (current === stage ? null : current))}
              onDrop={() => {
                if (accepts) onMove(dragged.id, stage);
                // The moved tile is remounted, so its dragend may never arrive.
                endDrag();
              }}
              onDragStart={setDraggedId}
              onDragEnd={endDrag}
            />
          );
        })}
      </div>
    </Card>
  );
}
