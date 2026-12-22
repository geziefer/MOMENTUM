import { useState } from "react";
import { ActionList } from "./components/ActionList";
import { KeyFigures } from "./components/KeyFigures";
import { NewOpportunityDialog } from "./components/NewOpportunityDialog";
import { PageHeader } from "./components/PageHeader";
import { PipelineBoard } from "./components/PipelineBoard";
import { toggleAction } from "./domain/actions";
import { createOpportunity, type OpportunityDraft } from "./domain/draft";
import { moveOpportunity, ownersOf, type MoveTarget } from "./domain/pipeline";
import type { Action, Opportunity } from "./domain/types";

interface AppProps {
  initialOpportunities: Opportunity[];
  initialActions: Action[];
  today: string;
}

export function App({ initialOpportunities, initialActions, today }: AppProps) {
  const [opportunities, setOpportunities] = useState(initialOpportunities);
  const [actions, setActions] = useState(initialActions);
  const [creating, setCreating] = useState(false);

  function handleCreate(draft: OpportunityDraft) {
    const created = createOpportunity(draft, crypto.randomUUID(), today);
    setOpportunities((current) => [...current, created.opportunity]);
    setActions((current) => [...current, created.action]);
  }

  function handleMove(id: string, target: MoveTarget) {
    setOpportunities((current) => moveOpportunity(current, id, target, today));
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
            onMove={handleMove}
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
    </>
  );
}
