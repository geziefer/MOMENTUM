import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import type { Action, Opportunity } from "./domain/types";

const today = "2026-01-15";

const opportunities: Opportunity[] = [
  {
    id: "o1",
    company: "Open Company",
    title: "New portal",
    stage: "proposal",
    value: 200000,
    owner: "Test Owner",
    closeDate: "2026-02-20",
    lastContact: "2026-01-10",
  },
  {
    id: "o2",
    company: "Won Company",
    title: "New shop",
    stage: "won",
    value: 50000,
    owner: "Test Owner",
    closeDate: "2026-01-05",
    lastContact: "2026-01-05",
  },
];

const actions: Action[] = [
  {
    id: "a1",
    opportunityId: "o1",
    title: "Send the offer",
    dueDate: "2026-01-14",
    done: false,
  },
];

const keyFigure = (label: string) => screen.getByText(label).parentElement;

const opportunityIn = (id: string, stage: Opportunity["stage"], value: number): Opportunity => ({
  id,
  company: `Company ${id}`,
  title: "Test project",
  stage,
  value,
  owner: "Test Owner",
  closeDate: "2026-01-05",
  lastContact: "2026-01-05",
});

describe("App", () => {
  it("shows the key figures", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€100,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Actions due")).toHaveTextContent("1 overdue, 0 today");
  });

  it("AC1: shows the forecast and its share of the open pipeline", () => {
    render(
      <App
        initialOpportunities={[opportunityIn("o1", "proposal", 200000)]}
        initialActions={[]}
        today={today}
      />,
    );

    expect(keyFigure("Weighted forecast")).toHaveTextContent("€100,000");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("50% of the open pipeline");
  });

  it("AC2: rounds the share to a whole percent", () => {
    render(
      <App
        initialOpportunities={[
          opportunityIn("o1", "lead", 100000),
          opportunityIn("o2", "proposal", 200000),
        ]}
        initialActions={[]}
        today={today}
      />,
    );

    expect(screen.getByText("37% of the open pipeline")).toBeVisible();
    expect(keyFigure("Weighted forecast")).toHaveTextContent("37% of the open pipeline");
  });

  it("AC3: says that there is no open pipeline", () => {
    render(
      <App
        initialOpportunities={[opportunityIn("o1", "won", 50000)]}
        initialActions={[]}
        today={today}
      />,
    );

    expect(keyFigure("Weighted forecast")).toHaveTextContent("No open pipeline");
  });

  it("shows open opportunities in the column of their stage", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    const proposal = within(screen.getByRole("region", { name: "Proposal" }));
    expect(proposal.getByRole("article", { name: "Open Company" })).toHaveTextContent("€200,000");
    expect(screen.queryByRole("article", { name: "Won Company" })).not.toBeInTheDocument();
  });

  it("shows on each opportunity what is to be done and when", async () => {
    const user = userEvent.setup();
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    const card = screen.getByRole("article", { name: "Open Company" });
    expect(card).toHaveTextContent("Send the offer 1 day overdue");

    await user.click(screen.getByRole("checkbox", { name: /Send the offer/ }));
    expect(card).toHaveTextContent("No next action");
  });

  it("creates a lead with its first action", async () => {
    const user = userEvent.setup();
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    await user.click(screen.getByRole("button", { name: "New lead or opportunity" }));
    await user.type(screen.getByLabelText("Company"), "New Company");
    await user.type(screen.getByLabelText("What it is about"), "New app");
    await user.type(screen.getByLabelText("Value in euros"), "80000");
    await user.type(screen.getByLabelText("Owner"), "Test Owner");
    await user.type(screen.getByLabelText("First action"), "Arrange a call");
    await user.click(screen.getByRole("button", { name: "Create" }));

    const leads = within(screen.getByRole("region", { name: "Lead" }));
    const card = leads.getByRole("article", { name: "New Company" });
    expect(card).toHaveTextContent("€80,000");
    expect(card).toHaveTextContent("Arrange a call 22 Jan");
    expect(screen.getByRole("checkbox", { name: /Arrange a call/ })).not.toBeChecked();
    expect(keyFigure("Open pipeline")).toHaveTextContent("€280,000");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("creates nothing when the dialog is cancelled", async () => {
    const user = userEvent.setup();
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    await user.click(screen.getByRole("button", { name: "New lead or opportunity" }));
    await user.type(screen.getByLabelText("Company"), "New Company");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("New Company")).not.toBeInTheDocument();
  });

  it("moves a ticked action to the completed ones and back", async () => {
    const user = userEvent.setup();
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    await user.click(screen.getByRole("checkbox", { name: /Send the offer/ }));
    expect(screen.getByText("All actions are done.")).toBeVisible();
    expect(keyFigure("Actions due")).toHaveTextContent("0 overdue, 0 today");

    const completed = within(screen.getByRole("list", { name: "Completed actions" }));
    await user.click(completed.getByRole("checkbox", { name: /Send the offer/ }));
    const open = within(screen.getByRole("list", { name: "Open actions" }));
    expect(open.getByText("1 day overdue")).toBeVisible();
  });

  it("says so when there are no opportunities and no actions", () => {
    render(<App initialOpportunities={[]} initialActions={[]} today={today} />);

    expect(screen.getAllByText("Nothing in this stage.")).toHaveLength(4);
    expect(screen.getByText("All actions are done.")).toBeVisible();
  });
});

describe("stage panels", () => {
  const stages = [
    ["lead", "Lead"],
    ["qualified", "Qualified"],
    ["proposal", "Proposal"],
    ["negotiation", "Negotiation"],
  ] as const;

  const panel = (name: string) => screen.getByRole("region", { name });

  const renderBoard = (initial: Opportunity[]) =>
    render(<App initialOpportunities={initial} initialActions={[]} today={today} />);

  it("AC1: holds the header and cards of each stage in its own panel", () => {
    renderBoard(stages.map(([stage]) => opportunityIn(stage, stage, 200000)));

    for (const [stage, name] of stages) {
      const region = within(panel(name));
      expect(region.getByRole("heading", { name })).toBeVisible();
      expect(region.getByText("1")).toBeVisible();
      expect(region.getAllByText("€200,000")[0]).toBeVisible();
      expect(region.getAllByRole("article")).toHaveLength(1);
      expect(region.getByRole("article", { name: `Company ${stage}` })).toBeVisible();
    }
  });

  it("AC2: marks each panel with its stage and names the stage in text", () => {
    renderBoard([]);

    for (const [stage, name] of stages) {
      expect(panel(name)).toHaveClass("stage", `stage-${stage}`);
      expect(within(panel(name)).getByRole("heading", { name })).toBeVisible();
    }
  });

  it("AC3: puts all four panels side by side in one board, in pipeline order", () => {
    renderBoard([
      opportunityIn("o1", "lead", 100000),
      opportunityIn("o2", "lead", 100000),
      opportunityIn("o3", "lead", 100000),
      opportunityIn("o4", "qualified", 100000),
    ]);

    const panels = stages.map(([, name]) => panel(name));
    expect(Array.from(panels[0]?.parentElement?.children ?? [])).toEqual(panels);
    expect(panels.map((element) => within(element).queryAllByRole("article").length)).toEqual([
      3, 1, 0, 0,
    ]);
  });

  it("AC4: shows the complete panel of a stage without deals", () => {
    renderBoard([opportunityIn("o1", "lead", 100000)]);

    for (const [stage, name] of stages.slice(1)) {
      const region = within(panel(name));
      expect(panel(name)).toHaveClass("stage", `stage-${stage}`);
      expect(region.getByRole("heading", { name })).toBeVisible();
      expect(region.getByText("0")).toBeVisible();
      expect(region.getByText("€0")).toBeVisible();
      expect(region.getByText("Nothing in this stage.")).toBeVisible();
    }
  });

  it("AC5: shows a long company name and a large value in full in every panel", () => {
    renderBoard(
      stages.map(([stage]) => ({
        ...opportunityIn(stage, stage, 1250000),
        company: "Kestermann Medizintechnik",
      })),
    );

    for (const [, name] of stages) {
      const card = within(panel(name)).getByRole("article", { name: "Kestermann Medizintechnik" });
      expect(card).toHaveTextContent("Kestermann Medizintechnik");
      expect(card).toHaveTextContent("€1,250,000");
    }
  });
});
