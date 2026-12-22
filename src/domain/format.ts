import type { BoardStage, Stage } from "./types";

const money = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const shortDate = new Intl.DateTimeFormat("en-IE", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const longDate = new Intl.DateTimeFormat("en-IE", { dateStyle: "full", timeZone: "UTC" });

const stageNames: Record<Stage, string> = {
  lead: "Lead",
  qualified: "Qualified",
  proposal: "Proposal",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

const stageDescriptions: Record<BoardStage, string> = {
  lead: "First interest",
  qualified: "Need confirmed",
  proposal: "Offer sent",
  negotiation: "Agreeing on terms",
  won: "Last 90 days",
};

export const describeStage = (stage: BoardStage): string => stageDescriptions[stage];
export const formatMoney = (euros: number): string => money.format(euros);
export const formatDate = (date: string): string => shortDate.format(new Date(date));
export const formatLongDate = (date: string): string => longDate.format(new Date(date));
export const formatStage = (stage: Stage): string => stageNames[stage];

export function formatCount(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
