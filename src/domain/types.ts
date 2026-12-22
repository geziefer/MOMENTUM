export const OPEN_STAGES = ["lead", "qualified", "proposal", "negotiation"] as const;

export type OpenStage = (typeof OPEN_STAGES)[number];
export type BoardStage = OpenStage | "won";
export type Stage = BoardStage | "lost";

export interface Opportunity {
  id: string;
  company: string;
  title: string;
  stage: Stage;
  /** Whole euros. */
  value: number;
  owner: string;
  /** ISO date. Expected while the opportunity is open, actual once it is won or lost. */
  closeDate: string;
  /** ISO date of the last conversation with the customer. */
  lastContact: string;
}

export interface Action {
  id: string;
  opportunityId: string;
  title: string;
  /** ISO date. */
  dueDate: string;
  done: boolean;
}
