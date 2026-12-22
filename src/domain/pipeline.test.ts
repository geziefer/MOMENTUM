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
import type { BoardStage, Opportunity } from "./types";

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
  it("lists every board stage in pipeline order, including empty ones", () => {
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

  it("AC2: sorts the won deals by value and leaves out old and lost ones", () => {
    const won = { stage: "won", closeDate: "2026-01-05" } as const;
    const result = groupByStage(
      [
        opportunity({ ...won, id: "small", value: 100 }),
        opportunity({ ...won, id: "old", closeDate: "2025-10-01" }),
        opportunity({ id: "lost", stage: "lost", closeDate: "2026-01-05" }),
        opportunity({ ...won, id: "large", value: 900 }),
      ],
      "2026-01-15",
    );
    expect(result[4]?.opportunities.map(({ id }) => id)).toEqual(["large", "small"]);
  });
});

describe("moveOpportunity", () => {
  const move = (from: Opportunity["stage"], to: BoardStage) =>
    moveOpportunity([opportunity({ stage: from })], "o1", to, "2026-01-15")[0];

  it("AC4: moves forwards and backwards without changing dates", () => {
    expect(move("lead", "negotiation")).toEqual(opportunity({ stage: "negotiation" }));
    expect(move("negotiation", "lead")).toEqual(opportunity({ stage: "lead" }));
  });

  it("AC5: closes a deal today when it is won and keeps the date when it leaves", () => {
    expect(move("proposal", "won")).toEqual(opportunity({ stage: "won", closeDate: "2026-01-15" }));
    expect(move("won", "proposal")).toEqual(opportunity({ stage: "proposal" }));
  });

  it("AC6: changes nothing for the same stage or an unknown deal", () => {
    const deals = [opportunity({ stage: "won" })];
    expect(moveOpportunity(deals, "o1", "won", "2026-01-15")).toEqual(deals);
    expect(moveOpportunity(deals, "unknown", "lead", "2026-01-15")).toEqual(deals);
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
