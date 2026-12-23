import { describe, expect, it } from "vitest";
import { describeChanges, describeMove, moveOpportunity } from "./move";
import type { Opportunity } from "./types";

const today = "2026-01-15";

const deal: Opportunity = {
  id: "o1",
  company: "Open Company",
  title: "New portal",
  stage: "lead",
  value: 200000,
  owner: "Test Owner",
  closeDate: "2026-02-20",
  lastContact: "2026-01-10",
};

describe("describeChanges", () => {
  it("AC3: lists the stage and the last contact", () => {
    expect(describeChanges(deal, "negotiation", today)).toEqual([
      "Stage: Lead → Negotiation",
      "Last contact: 10 Jan → 15 Jan",
    ]);
  });

  it("AC3: leaves out dates that stay the same", () => {
    expect(describeChanges({ ...deal, lastContact: today }, "qualified", today)).toEqual([
      "Stage: Lead → Qualified",
    ]);
  });

  it("AC6: lists the close date when the deal is won", () => {
    expect(describeChanges(deal, "won", today)).toEqual([
      "Stage: Lead → Won",
      "Last contact: 10 Jan → 15 Jan",
      "Close date: 20 Feb → 15 Jan",
    ]);
  });
});

describe("moveOpportunity", () => {
  it("AC5: moves across several stages and backwards by the same rules", () => {
    const forward = moveOpportunity(deal, "negotiation", " Budget approved ", today);
    expect(forward).toMatchObject({
      stage: "negotiation",
      lastContact: today,
      closeDate: "2026-02-20",
    });
    expect(forward.lastMove).toEqual({
      from: "lead",
      to: "negotiation",
      date: today,
      comment: "Budget approved",
    });

    const back = moveOpportunity(forward, "qualified", "Budget cut", "2026-01-16");
    expect(back).toMatchObject({
      stage: "qualified",
      lastContact: "2026-01-16",
      closeDate: "2026-02-20",
    });
    expect(back.lastMove && describeMove(back.lastMove)).toBe(
      "Negotiation to Qualified, 16 Jan: Budget cut",
    );
    expect(deal.stage).toBe("lead");
  });
});
