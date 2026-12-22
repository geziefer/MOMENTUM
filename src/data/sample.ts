import { addDays } from "../domain/dates";
import type { Action, Opportunity, Stage } from "../domain/types";

// Companies, people and figures are invented. Dates are days relative to today,
// so the dashboard looks current whenever it is opened.

type OpportunityRow = [
  id: string,
  company: string,
  title: string,
  stage: Stage,
  value: number,
  owner: string,
  closesIn: number,
  lastContact: number,
];
type ActionRow = [id: string, opportunityId: string, title: string, dueIn: number];

const opportunityRows: OpportunityRow[] = [
  [
    "o1",
    "Velstrand Logistics",
    "Warehouse control system",
    "negotiation",
    640000,
    "Mara Lindholt",
    12,
    -1,
  ],
  [
    "o2",
    "Alpenquell Maschinenbau",
    "Spare parts shop",
    "proposal",
    485000,
    "Jonas Feldrich",
    34,
    -4,
  ],
  ["o3", "Castellune Pharma", "Field service platform", "qualified", 720000, "Elif Arsoy", 71, -19],
  ["o4", "Quillhaven Insurance", "Broker portal", "proposal", 390000, "Mara Lindholt", 27, -2],
  ["o5", "Orvanne Retail", "Loyalty programme", "negotiation", 275000, "Tom Verhoeck", 9, -3],
  [
    "o6",
    "Vossmarker Energie",
    "Customer self-service",
    "qualified",
    310000,
    "Jonas Feldrich",
    58,
    -8,
  ],
  ["o7", "Brannoch Foods", "Demand planning", "lead", 420000, "Elif Arsoy", 96, -6],
  ["o8", "Tavirel Mobility", "Fleet data platform", "proposal", 265000, "Tom Verhoeck", 41, -23],
  ["o9", "Hollingmere Glass", "Order tracking", "qualified", 145000, "Mara Lindholt", 49, -5],
  ["o10", "Sundrevik Shipping", "Booking app", "qualified", 230000, "Tom Verhoeck", 110, -12],
  ["o11", "Marzanetti Ceramiche", "Product configurator", "lead", 95000, "Jonas Feldrich", 83, -9],
  ["o12", "Ostrelle Hotels", "Guest app", "negotiation", 180000, "Elif Arsoy", 18, -16],
  ["o13", "Kestermann Medizintechnik", "Service portal", "won", 360000, "Mara Lindholt", -11, -11],
  ["o14", "Pellworth Publishing", "Subscription platform", "won", 215000, "Tom Verhoeck", -38, -30],
  ["o15", "Drovenka Textiles", "Online shop", "won", 170000, "Jonas Feldrich", -64, -52],
  ["o16", "Lindmere Bank", "Advisor workplace", "lost", 340000, "Elif Arsoy", -25, -25],
];

const actionRows: ActionRow[] = [
  ["a1", "o1", "Send the revised contract", 0],
  ["a2", "o12", "Call about the open budget question", -3],
  ["a3", "o5", "Agree on the start date", 0],
  ["a4", "o8", "Follow up on the proposal", -1],
  ["a5", "o4", "Present the proposal to the board", 1],
  ["a6", "o2", "Prepare a reference visit", 3],
  ["a7", "o3", "Invite to a requirements workshop", 6],
  ["a8", "o7", "Schedule the first meeting", 8],
  ["a9", "o6", "Confirm the project scope", 2],
  ["a10", "o9", "Meet the operations manager", 5],
  ["a11", "o10", "Send the product overview", 7],
  ["a12", "o11", "Ask about the budget", 9],
  ["a13", "o1", "Introduce the project team", 10],
];

export function sampleOpportunities(today: string): Opportunity[] {
  return opportunityRows.map(
    ([id, company, title, stage, value, owner, closesIn, lastContact]) => ({
      id,
      company,
      title,
      stage,
      value,
      owner,
      closeDate: addDays(today, closesIn),
      lastContact: addDays(today, lastContact),
    }),
  );
}

export function sampleActions(today: string): Action[] {
  return actionRows.map(([id, opportunityId, title, dueIn]) => ({
    id,
    opportunityId,
    title,
    dueDate: addDays(today, dueIn),
    done: false,
  }));
}
