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

describe("App", () => {
  it("shows the key figures", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€100,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Actions due")).toHaveTextContent("1 overdue, 0 today");
  });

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

  const stageRegion = (name: string) => within(screen.getByRole("region", { name }));
  const stageHeader = (name: string) =>
    stageRegion(name).getByRole("heading", { level: 3, name }).parentElement;
  const cardIn = (stage: string, company: string) =>
    stageRegion(stage).queryByRole("article", { name: company });
  const button = (name: string) => screen.getByRole("button", { name });

  function renderDeals(deals: Opportunity[], dealActions: Action[] = []) {
    render(<App initialOpportunities={deals} initialActions={dealActions} today={today} />);
    return userEvent.setup();
  }

  const proposalDeal: Opportunity = {
    ...opportunityIn("o1", "proposal", 200000),
    closeDate: "2026-02-20",
    lastContact: "2026-01-10",
  };

  it("AC1: offers on each card the moves of its stage", () => {
    renderDeals([
      opportunityIn("o1", "lead", 1000),
      opportunityIn("o2", "qualified", 1000),
      opportunityIn("o3", "proposal", 1000),
      opportunityIn("o4", "negotiation", 1000),
    ]);

    const buttonsOf = (company: string) =>
      within(screen.getByRole("article", { name: company }))
        .getAllByRole("button")
        .map((element) => element.textContent);
    expect(buttonsOf("Company o1")).toEqual(["Move to Qualified"]);
    expect(buttonsOf("Company o2")).toEqual(["Back to Lead", "Move to Proposal"]);
    expect(buttonsOf("Company o3")).toEqual(["Back to Qualified", "Move to Negotiation"]);
    expect(buttonsOf("Company o4")).toEqual(["Back to Proposal", "Mark as won"]);
  });

  it("AC2: moves a deal to the next stage and updates the totals", async () => {
    const user = renderDeals([proposalDeal]);
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€100,000");

    await user.click(button("Move to Negotiation"));

    const card = cardIn("Negotiation", "Company o1");
    expect(card).toHaveTextContent("20 Feb");
    expect(card).toHaveTextContent("10 Jan");
    expect(cardIn("Proposal", "Company o1")).not.toBeInTheDocument();
    expect(stageHeader("Negotiation")).toHaveTextContent("€200,000");
    expect(stageHeader("Proposal")).toHaveTextContent("€0");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€160,000");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
  });

  it("AC3: moves a deal back one stage", async () => {
    const user = renderDeals([proposalDeal]);
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€100,000");

    await user.click(button("Back to Qualified"));

    expect(cardIn("Qualified", "Company o1")).toBeInTheDocument();
    expect(cardIn("Proposal", "Company o1")).not.toBeInTheDocument();
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€60,000");
  });

  it("AC4: counts a deal marked as won today", async () => {
    const user = renderDeals([
      { ...proposalDeal, stage: "negotiation" },
      opportunityIn("o2", "won", 50000),
    ]);
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("1 deal");

    await user.click(button("Mark as won"));

    expect(screen.queryByRole("article", { name: "Company o1" })).not.toBeInTheDocument();
    expect(keyFigure("Open pipeline")).toHaveTextContent("€0");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€0");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€250,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("2 deals");
  });

  it("AC5: keeps the open action of a won deal", async () => {
    const user = renderDeals([opportunityIn("o1", "negotiation", 200000)], actions);

    await user.click(button("Mark as won"));

    const open = within(screen.getByRole("list", { name: "Open actions" }));
    expect(open.getByRole("checkbox", { name: /Send the offer/ })).not.toBeChecked();
    expect(open.getByText(/Company o1/)).toBeVisible();
    expect(keyFigure("Actions due")).toHaveTextContent("1 overdue, 0 today");
  });

  it("AC6: keeps a stage sorted by largest value after a move", async () => {
    const user = renderDeals([
      opportunityIn("o1", "lead", 100000),
      opportunityIn("o2", "qualified", 300000),
      opportunityIn("o3", "qualified", 50000),
    ]);

    await user.click(button("Move to Qualified"));

    const names = stageRegion("Qualified")
      .getAllByRole("article")
      .map((card) => card.getAttribute("aria-label"));
    expect(names).toEqual(["Company o2", "Company o1", "Company o3"]);
    expect(stageHeader("Qualified")).toHaveTextContent("3€450,000");
    expect(stageHeader("Lead")).toHaveTextContent("0€0");
    expect(stageRegion("Lead").getByText("Nothing in this stage.")).toBeVisible();
  });

  it("says so when there are no opportunities and no actions", () => {
    render(<App initialOpportunities={[]} initialActions={[]} today={today} />);

    expect(screen.getAllByText("Nothing in this stage.")).toHaveLength(4);
    expect(screen.getByText("All actions are done.")).toBeVisible();
  });
});
