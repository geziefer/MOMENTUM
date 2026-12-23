import { useState } from "react";
import { ActionList } from "./components/ActionList";
import { KeyFigures } from "./components/KeyFigures";
import { MoveDialog } from "./components/MoveDialog";
import { NewOpportunityDialog } from "./components/NewOpportunityDialog";
import { PageHeader } from "./components/PageHeader";
import { PipelineBoard } from "./components/PipelineBoard";
import { toggleAction } from "./domain/actions";
import { createOpportunity, type OpportunityDraft } from "./domain/draft";
import { moveOpportunity } from "./domain/move";
import { ownersOf } from "./domain/pipeline";
import type { Action, BoardStage, Opportunity } from "./domain/types";

interface AppProps {
  initialOpportunities: Opportunity[];
  initialActions: Action[];
  today: string;
}

export function App({ initialOpportunities, initialActions, today }: AppProps) {
  const [opportunities, setOpportunities] = useState(initialOpportunities);
  const [actions, setActions] = useState(initialActions);
  const [creating, setCreating] = useState(false);
  const [pendingMove, setPendingMove] = useState<{
    opportunity: Opportunity;
    to: BoardStage;
  } | null>(null);

  function handleDrop(id: string, to: BoardStage) {
    const opportunity = opportunities.find((candidate) => candidate.id === id);
    if (opportunity) setPendingMove({ opportunity, to });
  }

  function handleMove(id: string, to: BoardStage, comment: string) {
    setOpportunities((current) =>
      current.map((opportunity) =>
        opportunity.id === id ? moveOpportunity(opportunity, to, comment, today) : opportunity,
      ),
    );
  }

  function handleCreate(draft: OpportunityDraft) {
    const created = createOpportunity(draft, crypto.randomUUID(), today);
    setOpportunities((current) => [...current, created.opportunity]);
    setActions((current) => [...current, created.action]);
  }

  return (
    <>
      <PageHeader today={today} onCreate={() => setCreating(true)} />
      <main className="page-width">
        <KeyFigures opportunities={opportunities} actions={actions} today={today} />
        <div className="columns">
          <PipelineBoard
            opportunities={opportunities}
            actions={actions}
            today={today}
            onMove={handleDrop}
          />
          <ActionList
            actions={actions}
            opportunities={opportunities}
            today={today}
            onToggle={(id) => setActions((current) => toggleAction(current, id))}
          />
        </div>
      </main>
      <footer className="page-width page-footer">
        Demo with invented companies, people and figures.
      </footer>
      {creating && (
        <NewOpportunityDialog
          owners={ownersOf(opportunities)}
          today={today}
          onCreate={handleCreate}
          onClose={() => setCreating(false)}
        />
      )}
      {pendingMove && (
        <MoveDialog
          opportunity={pendingMove.opportunity}
          to={pendingMove.to}
          today={today}
          onMove={(comment) => handleMove(pendingMove.opportunity.id, pendingMove.to, comment)}
          onClose={() => setPendingMove(null)}
        />
      )}
    </>
  );
}
