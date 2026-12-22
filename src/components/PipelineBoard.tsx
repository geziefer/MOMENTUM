import { groupByStage, type MoveTarget } from "../domain/pipeline";
import type { Action, Opportunity } from "../domain/types";
import { Card } from "./Card";
import { StageColumn } from "./StageColumn";

interface PipelineBoardProps {
  opportunities: Opportunity[];
  actions: Action[];
  today: string;
  onMove: (id: string, target: MoveTarget) => void;
}

export function PipelineBoard({ opportunities, actions, today, onMove }: PipelineBoardProps) {
  const groups = groupByStage(opportunities);
  const largestValue = Math.max(...groups.map(({ value }) => value));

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
            onMove={onMove}
          />
        ))}
      </div>
    </Card>
  );
}
