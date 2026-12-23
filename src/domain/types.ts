export const OPEN_STAGES = ["lead", "qualified", "proposal", "negotiation"] as const;

export type OpenStage = (typeof OPEN_STAGES)[number];
export type Stage = OpenStage | "won" | "lost";

/** The columns of the board, in order. */
export const BOARD_STAGES = [...OPEN_STAGES, "won"] as const;

export type BoardStage = (typeof BOARD_STAGES)[number];

export interface StageMove {
  from: Stage;
  to: BoardStage;
  /** ISO date. */
  date: string;
  /** Why the opportunity was moved. */
  comment: string;
}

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
  lastMove?: StageMove;
}

export interface Action {
  id: string;
  opportunityId: string;
  title: string;
  /** ISO date. */
  dueDate: string;
  done: boolean;
}
