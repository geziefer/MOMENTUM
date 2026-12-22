import type { Action, OpenStage, Opportunity } from "./types";

/** What a person enters to create a lead or an opportunity with its first action. */
export interface OpportunityDraft {
  company: string;
  title: string;
  stage: OpenStage;
  value: number;
  owner: string;
  closeDate: string;
  actionTitle: string;
  actionDueDate: string;
}

export function createOpportunity(
  draft: OpportunityDraft,
  id: string,
  today: string,
): { opportunity: Opportunity; action: Action } {
  return {
    opportunity: {
      id,
      company: draft.company.trim(),
      title: draft.title.trim(),
      stage: draft.stage,
      value: draft.value,
      owner: draft.owner.trim(),
      closeDate: draft.closeDate,
      lastContact: today,
    },
    action: {
      id: `${id}-first-action`,
      opportunityId: id,
      title: draft.actionTitle.trim(),
      dueDate: draft.actionDueDate,
      done: false,
    },
  };
}
