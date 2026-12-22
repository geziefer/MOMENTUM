import { describe, expect, it } from "vitest";
import {
  forecastShare,
  groupByStage,
  moveOpportunity,
  nextStage,
  openOpportunities,
  ownersOf,
  previousStage,
  weightedForecast,
  wonWithin,
} from "./pipeline";
import { OPEN_STAGES, type Opportunity } from "./types";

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
    const result = groupByStage([
      opportunity({ id: "small", stage: "proposal", value: 200 }),
      opportunity({ id: "large", stage: "proposal", value: 300 }),
      opportunity({ id: "won", stage: "won", value: 400 }),
    ]);
    expect(result.map(({ stage, value }) => [stage, value])).toEqual([
      ["lead", 0],
      ["qualified", 0],
      ["proposal", 500],
      ["negotiation", 0],
    ]);
    expect(result[2]?.opportunities.map(({ id }) => id)).toEqual(["large", "small"]);
  });
});

describe("previousStage and nextStage", () => {
  it("AC1: name the neighbours of every open stage", () => {
    expect(OPEN_STAGES.map(previousStage)).toEqual([null, "lead", "qualified", "proposal"]);
    expect(OPEN_STAGES.map(nextStage)).toEqual(["qualified", "proposal", "negotiation", "won"]);
  });
});

describe("moveOpportunity", () => {
  const before = [
    opportunity({ id: "moved", stage: "proposal" }),
    opportunity({ id: "other", stage: "proposal" }),
  ];

  it("AC2: changes only the stage of the matching opportunity", () => {
    const input = structuredClone(before);
    const result = moveOpportunity(input, "moved", "negotiation", "2026-01-15");
    expect(result).toEqual([{ ...before[0], stage: "negotiation" }, before[1]]);
    expect(input).toEqual(before);
  });

  it("AC4: closes a won opportunity today and keeps the last contact", () => {
    const result = moveOpportunity(before, "moved", "won", "2026-01-15");
    expect(result[0]).toEqual({ ...before[0], stage: "won", closeDate: "2026-01-15" });
    expect(result[0]?.lastContact).toBe("2026-01-10");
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
