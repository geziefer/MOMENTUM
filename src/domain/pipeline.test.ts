import { describe, expect, it } from "vitest";
import {
  forecastShare,
  groupByStage,
  moveOpportunity,
  openOpportunities,
  ownersOf,
  weightedForecast,
  wonWithin,
} from "./pipeline";
import type { Opportunity } from "./types";

function opportunity(overrides: Partial<Opportunity>): Opportunity {
  return {
    id: "o1",
    company: "Test Company",
    title: "Test project",
    stage: "lead",
    value: 1000,
    owner: "Test Owner",
    closeDate: "2026-02-01",
    lastContact: "2026-01-10",
    ...overrides,
  };
}

describe("openOpportunities", () => {
  it("leaves out won and lost opportunities and puts the largest first", () => {
    const result = openOpportunities([
      opportunity({ id: "small", value: 100 }),
      opportunity({ id: "won", stage: "won" }),
      opportunity({ id: "lost", stage: "lost" }),
      opportunity({ id: "large", value: 900 }),
    ]);
    expect(result.map(({ id }) => id)).toEqual(["large", "small"]);
  });
});

describe("weightedForecast", () => {
  it("weights open opportunities by the probability of their stage", () => {
    const result = weightedForecast([
      opportunity({ stage: "lead", value: 1000 }),
      opportunity({ stage: "negotiation", value: 1000 }),
      opportunity({ stage: "won", value: 1000 }),
    ]);
    expect(result).toBe(900);
  });
});

describe("forecastShare", () => {
  it("AC2: rounds to a whole percent and ignores closed opportunities", () => {
    const result = forecastShare([
      opportunity({ stage: "lead", value: 100000 }),
      opportunity({ stage: "proposal", value: 200000 }),
      opportunity({ stage: "won", value: 500000 }),
      opportunity({ stage: "lost", value: 500000 }),
    ]);
    expect(result).toBe(37);
  });

  it("AC3: gives no share without an open opportunity", () => {
    expect(forecastShare([])).toBeNull();
    expect(
      forecastShare([opportunity({ stage: "won" }), opportunity({ stage: "lost" })]),
    ).toBeNull();
  });
});

describe("wonWithin", () => {
  it("includes the first day of the period and leaves out older, future and lost ones", () => {
    const result = wonWithin(
      [
        opportunity({ id: "first day", stage: "won", closeDate: "2026-01-05" }),
        opportunity({ id: "too old", stage: "won", closeDate: "2026-01-04" }),
        opportunity({ id: "future", stage: "won", closeDate: "2026-01-16" }),
        opportunity({ id: "lost", stage: "lost", closeDate: "2026-01-10" }),
      ],
      10,
      "2026-01-15",
    );
    expect(result.map(({ id }) => id)).toEqual(["first day"]);
  });
});

describe("groupByStage", () => {
  it("lists every open stage in pipeline order, including empty ones", () => {
    const result = groupByStage(
      [
        opportunity({ id: "small", stage: "proposal", value: 200 }),
        opportunity({ id: "large", stage: "proposal", value: 300 }),
        opportunity({ id: "won", stage: "won", value: 400, closeDate: "2026-01-05" }),
      ],
      "2026-01-15",
    );
    expect(result.map(({ stage, value }) => [stage, value])).toEqual([
      ["lead", 0],
      ["qualified", 0],
      ["proposal", 500],
      ["negotiation", 0],
      ["won", 400],
    ]);
    expect(result[2]?.opportunities.map(({ id }) => id)).toEqual(["large", "small"]);
  });

  it("AC2: lists recent wins largest first, without lost and older deals", () => {
    const won = (id: string, value: number, closeDate: string) =>
      opportunity({ id, value, closeDate, stage: "won" });
    const result = groupByStage(
      [
        won("small", 100, "2026-01-10"),
        won("too old", 500, "2025-10-16"),
        won("large", 900, "2025-10-17"),
        opportunity({ id: "lost", stage: "lost", closeDate: "2026-01-10" }),
      ],
      "2026-01-15",
    );
    expect(result[4]?.opportunities.map(({ id }) => id)).toEqual(["large", "small"]);
    expect(result[4]?.value).toBe(1000);
  });
});

describe("moveOpportunity", () => {
  const deals = [
    opportunity({ id: "moved", stage: "lead", value: 500 }),
    opportunity({ id: "other", stage: "negotiation", value: 100 }),
  ];

  it("AC4: moves a deal forwards and backwards, keeps its dates and leaves the input alone", () => {
    const forwards = moveOpportunity(deals, "moved", "negotiation", "2026-01-15");
    expect(forwards).toEqual([{ ...deals[0], stage: "negotiation" }, deals[1]]);
    expect(deals[0]?.stage).toBe("lead");
    expect(moveOpportunity(forwards, "moved", "lead", "2026-01-15")).toEqual(deals);

    const column = groupByStage(forwards, "2026-01-15")[3];
    expect(column?.opportunities.map(({ id }) => id)).toEqual(["moved", "other"]);
  });

  it("AC5: sets the close date to today on winning and keeps it afterwards", () => {
    const won = moveOpportunity(deals, "moved", "won", "2026-01-15");
    expect(won[0]).toEqual({ ...deals[0], stage: "won", closeDate: "2026-01-15" });
    const reopened = moveOpportunity(won, "moved", "proposal", "2026-01-16");
    expect(reopened[0]?.closeDate).toBe("2026-01-15");
  });

  it("AC6: changes nothing for a deal that is already in the column", () => {
    const won = [opportunity({ id: "won", stage: "won", closeDate: "2026-01-05" })];
    expect(moveOpportunity(won, "won", "won", "2026-01-15")).toEqual(won);
  });
});

describe("ownersOf", () => {
  it("names every owner once in alphabetical order", () => {
    const result = ownersOf([
      opportunity({ owner: "Zoe" }),
      opportunity({ owner: "Adam" }),
      opportunity({ owner: "Zoe" }),
    ]);
    expect(result).toEqual(["Adam", "Zoe"]);
  });
});
