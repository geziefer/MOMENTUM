import { describe, expect, it } from "vitest";
import {
  forecastShare,
  groupByStage,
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
  it("AC1: lists every column in pipeline order, including empty ones", () => {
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

  it("AC1: puts the deals won in the last 90 days under Won, largest first", () => {
    const won = (id: string, value: number, closeDate: string) =>
      opportunity({ id, stage: "won", value, closeDate });
    const result = groupByStage(
      [
        won("small", 100, "2026-01-05"),
        won("too old", 900, "2025-10-16"),
        won("large", 500, "2025-10-17"),
      ],
      "2026-01-15",
    );
    expect(result[4]?.opportunities.map(({ id }) => id)).toEqual(["large", "small"]);
    expect(result[4]?.value).toBe(600);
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
