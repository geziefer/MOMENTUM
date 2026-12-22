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
  const [dragged, setDragged] = useState<{ id: string; stage: BoardStage } | null>(null);
  const [overStage, setOverStage] = useState<BoardStage | null>(null);
  const groups = groupByStage(opportunities, today);
  const largestValue = Math.max(...groups.map(({ value }) => value));

  function endDrag() {
    setDragged(null);
    setOverStage(null);
  }

  return (
    <Card title="Leads and opportunities" note="By stage, largest first">
      <div className="board">
        {groups.map((group) => {
          const { stage } = group;
          const accepts = dragged !== null && dragged.stage !== stage;
          const highlighted = accepts && overStage === stage;

          return (
            <StageColumn
              key={stage}
              group={group}
              largestValue={largestValue}
              actions={actions}
              today={today}
              draggedId={dragged?.id ?? null}
              accepts={accepts}
              highlighted={highlighted}
              onDragStart={(id) => setDragged({ id, stage })}
              onDragEnd={endDrag}
              onHover={() => setOverStage(stage)}
              // The neighbour is entered before this column is left, so keep its highlight.
              onLeave={() => setOverStage((current) => (current === stage ? null : current))}
              onDrop={() => {
                if (highlighted) onMove(dragged.id, stage);
                // The moved tile is mounted anew, so its dragend may never arrive.
                endDrag();
              }}
            />
          );
        })}
      </div>
    </Card>
  );
}
