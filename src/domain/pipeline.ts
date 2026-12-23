import { daysBetween } from "./dates";
import { BOARD_STAGES, type BoardStage, type OpenStage, type Opportunity } from "./types";

/** How far back a deal counts as recently won. */
export const WON_PERIOD_DAYS = 90;

/** How likely an opportunity in this stage is to be won, in percent. */
export const STAGE_PROBABILITY: Record<OpenStage, number> = {
  lead: 10,
  qualified: 30,
  proposal: 50,
  negotiation: 80,
};

export type OpenOpportunity = Opportunity & { stage: OpenStage };

export interface StageGroup {
  stage: BoardStage;
  opportunities: Opportunity[];
  value: number;
}

export function isOpen(opportunity: Opportunity): opportunity is OpenOpportunity {
  return opportunity.stage !== "won" && opportunity.stage !== "lost";
}

/** Open opportunities, the largest first. */
export function openOpportunities(opportunities: Opportunity[]): OpenOpportunity[] {
  return opportunities.filter(isOpen).sort((a, b) => b.value - a.value);
}

export function totalValue(opportunities: Opportunity[]): number {
  return opportunities.reduce((sum, { value }) => sum + value, 0);
}

/** Value of the open opportunities, each weighted by the probability of its stage. */
export function weightedForecast(opportunities: Opportunity[]): number {
  const weighted = opportunities
    .filter(isOpen)
    .reduce((sum, { value, stage }) => sum + value * STAGE_PROBABILITY[stage], 0);
  return Math.round(weighted / 100);
}

/** Weighted forecast in whole percent of the open pipeline, or null if the pipeline is empty. */
export function forecastShare(opportunities: Opportunity[]): number | null {
  const total = totalValue(opportunities.filter(isOpen));
  if (total === 0) return null;
  return Math.round((weightedForecast(opportunities) / total) * 100);
}

/** Opportunities won within the given number of days up to and including today. */
export function wonWithin(
  opportunities: Opportunity[],
  days: number,
  today: string,
): Opportunity[] {
  return opportunities.filter(({ stage, closeDate }) => {
    const age = daysBetween(closeDate, today);
    return stage === "won" && age >= 0 && age <= days;
  });
}

/**
 * The opportunities of every board column in pipeline order, each with its total value and the
 * largest first. Won holds only the recently won ones.
 */
export function groupByStage(opportunities: Opportunity[], today: string): StageGroup[] {
  const won = wonWithin(opportunities, WON_PERIOD_DAYS, today).sort((a, b) => b.value - a.value);
  const shown = [...openOpportunities(opportunities), ...won];
  return BOARD_STAGES.map((stage) => {
    const inStage = shown.filter((opportunity) => opportunity.stage === stage);
    return { stage, opportunities: inStage, value: totalValue(inStage) };
  });
}

/** Everyone who owns an opportunity, in alphabetical order. */
export function ownersOf(opportunities: Opportunity[]): string[] {
  return [...new Set(opportunities.map(({ owner }) => owner))].sort();
}
