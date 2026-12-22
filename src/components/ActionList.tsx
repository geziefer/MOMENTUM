import { completedActions, openActions } from "../domain/actions";
import type { Action, Opportunity } from "../domain/types";
import { ActionItem } from "./ActionItem";
import { Card } from "./Card";

interface ActionListProps {
  actions: Action[];
  opportunities: Opportunity[];
  today: string;
  onToggle: (id: string) => void;
}

export function ActionList({ actions, opportunities, today, onToggle }: ActionListProps) {
  const companies = new Map(opportunities.map(({ id, company }) => [id, company]));
  const open = openActions(actions);
  const completed = completedActions(actions);

  const renderItem = (action: Action) => (
    <ActionItem
      key={action.id}
      action={action}
      company={companies.get(action.opportunityId) ?? "Unknown company"}
      today={today}
      onToggle={onToggle}
    />
  );

  return (
    <Card title="Next actions" note="Tick off what is done">
      {open.length === 0 ? (
        <p className="empty">All actions are done.</p>
      ) : (
        <ul className="actions" aria-label="Open actions">
          {open.map(renderItem)}
        </ul>
      )}
      {completed.length > 0 && (
        <>
          <h3>Done</h3>
          <ul className="actions" aria-label="Completed actions">
            {completed.map(renderItem)}
          </ul>
        </>
      )}
    </Card>
  );
}
