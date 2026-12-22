// Probes the styles the page really gets: the rules of styles.css that apply at a window width are
// loaded into the document. jsdom resolves the cascade and the variables, but it does no layout.
import { cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App";
import type { Opportunity } from "./domain/types";

const css = readFileSync("src/styles.css", "utf8");
const style = document.createElement("style");

/** jsdom ignores media queries, so the matching ones are unwrapped here. */
function applyStylesAt(width: number) {
  // The source text is kept: rewriting it from the parsed rules loses shorthands that use var().
  style.textContent = css.replace(
    /@media \(max-width: (\d+)px\) \{([\s\S]*?)\n\}/g,
    (_block, maxWidth: string, rules: string) => (width <= Number(maxWidth) ? rules : ""),
  );
  document.head.append(style);
}

const stages = [
  ["lead", "Lead", "rgb(148, 163, 184)"],
  ["qualified", "Qualified", "rgb(91, 155, 255)"],
  ["proposal", "Proposal", "rgb(181, 140, 255)"],
  ["negotiation", "Negotiation", "rgb(242, 139, 208)"],
] as const;

const deal = (id: string, stage: Opportunity["stage"]): Opportunity => ({
  id,
  company: "Kestermann Medizintechnik",
  title: "Test project",
  stage,
  value: 1250000,
  owner: "Test Owner",
  closeDate: "2026-01-05",
  lastContact: "2026-01-05",
});

const dealInEveryStage = stages.map(([stage]) => deal(stage, stage));

function renderAt(width: number, opportunities: Opportunity[]) {
  applyStylesAt(width);
  render(
    createElement(App, {
      initialOpportunities: opportunities,
      initialActions: [],
      today: "2026-01-15",
    }),
  );
}

const panel = (name: string) => screen.getByRole("region", { name });
const board = () => panel("Lead").parentElement as HTMLElement;
const styleOf = (element: Element, property: string) =>
  getComputedStyle(element).getPropertyValue(property);

afterEach(() => style.remove());

describe("stage panel styles", () => {
  it("AC1: draws each stage with its header, bar and cards as a bordered panel", () => {
    renderAt(1440, dealInEveryStage);

    for (const [, name] of stages) {
      const element = panel(name);
      expect(element).toContainElement(screen.getByRole("heading", { name }));
      expect(element.querySelector(".stage-track")).not.toBeNull();
      expect(within(element).getByRole("article")).toBeVisible();

      expect(styleOf(element, "background-color")).toBe("rgb(5, 11, 30)");
      for (const side of ["right", "bottom", "left"]) {
        expect(styleOf(element, `border-${side}-width`)).toBe("1px");
        expect(styleOf(element, `border-${side}-style`)).toBe("solid");
        expect(styleOf(element, `border-${side}-color`)).toBe("rgb(35, 57, 95)");
      }
      expect(styleOf(element, "border-radius")).toBe("8px");
      expect(styleOf(element, "padding")).toBe("8px");
    }
    expect(styleOf(board(), "gap")).toBe("16px 12px");
  });

  it("AC2: gives each panel a solid 4px top edge in the colour of its stage", () => {
    renderAt(1440, []);

    for (const [stage, name, colour] of stages) {
      const element = panel(name);
      expect(styleOf(element, "border-top-width")).toBe("4px");
      expect(styleOf(element, "border-top-style")).toBe("solid");
      expect(styleOf(element, "border-top-color")).toBe(colour);
      expect(styleOf(document.documentElement, `--color-stage-${stage}`)).not.toBe("");
      expect(within(element).getByRole("heading", { name })).toBeVisible();
    }
  });

  it("AC3: lays the panels out in one row of equal height at 1440px", () => {
    renderAt(1440, [
      deal("o1", "lead"),
      deal("o2", "lead"),
      deal("o3", "lead"),
      deal("o4", "qualified"),
    ]);

    expect(board().children).toHaveLength(4);
    expect(styleOf(board(), "display")).toBe("grid");
    expect(styleOf(board(), "grid-template-columns")).toBe("repeat(4, minmax(0px, 1fr))");
    // Grid items fill the height of their row unless something sets their alignment or height.
    expect(["", "normal", "stretch"]).toContain(styleOf(board(), "align-items"));
    for (const [, name] of stages) {
      expect(["", "auto", "stretch"]).toContain(styleOf(panel(name), "align-self"));
      expect(["", "auto"]).toContain(styleOf(panel(name), "height"));
    }
  });

  it("AC5: arranges four, two or one panel per row and lets card text wrap", () => {
    const columnsByWidth = [
      [375, "minmax(0px, 1fr)"],
      [560, "minmax(0px, 1fr)"],
      [561, "repeat(2, minmax(0px, 1fr))"],
      [900, "repeat(2, minmax(0px, 1fr))"],
      [901, "repeat(4, minmax(0px, 1fr))"],
      [1241, "repeat(4, minmax(0px, 1fr))"],
      [1440, "repeat(4, minmax(0px, 1fr))"],
    ] as const;

    for (const [width, columns] of columnsByWidth) {
      renderAt(width, dealInEveryStage);

      expect(styleOf(board(), "grid-template-columns")).toBe(columns);
      for (const card of within(board()).getAllByRole("article")) {
        expect(styleOf(card, "overflow-wrap")).toBe("break-word");
        for (const element of [card, ...card.querySelectorAll("*")]) {
          expect(styleOf(element, "white-space")).not.toBe("nowrap");
          expect(styleOf(element, "overflow")).not.toBe("hidden");
          expect(styleOf(element, "text-overflow")).not.toBe("ellipsis");
        }
      }
      cleanup();
    }
  });
});
