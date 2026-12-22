import { useState } from "react";
import { groupByStage } from "../domain/pipeline";
import type { Action, BoardStage, Opportunity } from "../domain/types";
import { Card } from "./Card";
import { StageColumn, type DraggedDeal } from "./StageColumn";

interface PipelineBoardProps {
  opportunities: Opportunity[];
  actions: Action[];
  today: string;
  onMove: (id: string, stage: BoardStage) => void;
}

export function PipelineBoard({ opportunities, actions, today, onMove }: PipelineBoardProps) {
  const [dragged, setDragged] = useState<DraggedDeal | null>(null);
  const [target, setTarget] = useState<BoardStage | null>(null);
  const groups = groupByStage(opportunities, today);
  const largestValue = Math.max(...groups.map(({ value }) => value));

  function endDrag() {
    setDragged(null);
    setTarget(null);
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
            dragged={dragged}
            highlighted={target === group.stage}
            onDragStart={setDragged}
            onDragEnd={endDrag}
            onEnter={() => setTarget(group.stage)}
            onLeave={() => setTarget((current) => (current === group.stage ? null : current))}
            onDrop={(id) => {
              onMove(id, group.stage);
              endDrag();
            }}
          />
        ))}
      </div>
    </Card>
  );
}
