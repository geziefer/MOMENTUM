import { describe, expect, it } from "vitest";
import { describeDueDate, openActions, toggleAction, urgencyOf } from "./actions";
import type { Action } from "./types";

function action(id: string, dueDate: string, done = false): Action {
  return { id, opportunityId: "o1", title: "Call the customer", dueDate, done };
}

describe("openActions", () => {
  it("leaves out completed actions and puts the earliest due date first", () => {
    const result = openActions([
      action("later", "2026-01-20"),
      action("done", "2026-01-01", true),
      action("sooner", "2026-01-14"),
    ]);
    expect(result.map(({ id }) => id)).toEqual(["sooner", "later"]);
  });
});

describe("due dates", () => {
  it.each([
    ["2026-01-13", "overdue", "2 days overdue"],
    ["2026-01-14", "overdue", "1 day overdue"],
    ["2026-01-15", "today", "Today"],
    ["2026-01-16", "upcoming", "Tomorrow"],
    ["2026-01-17", "upcoming", "17 Jan"],
  ])("describes %s as %s: %s", (dueDate, urgency, description) => {
    expect(urgencyOf(action("a1", dueDate), "2026-01-15")).toBe(urgency);
    expect(describeDueDate(dueDate, "2026-01-15")).toBe(description);
  });
});

describe("toggleAction", () => {
  it("switches only the given action", () => {
    const result = toggleAction([action("a1", "2026-01-15"), action("a2", "2026-01-15")], "a2");
    expect(result.map(({ done }) => done)).toEqual([false, true]);
  });
});
