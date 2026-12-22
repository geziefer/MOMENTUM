import { createEvent, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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
    expect(proposal.queryByRole("article", { name: "Won Company" })).not.toBeInTheDocument();
    const won = within(screen.getByRole("region", { name: "Won" }));
    expect(won.getByRole("article", { name: "Won Company" })).toBeVisible();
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

    expect(screen.getAllByText("Nothing in this stage.")).toHaveLength(5);
    expect(screen.getByText("All actions are done.")).toBeVisible();
  });

  const column = (name: string) => screen.getByRole("region", { name });
  const tile = (company: string) => screen.getByRole("article", { name: company });
  const transfer = () => ({ dataTransfer: { setData: vi.fn(), effectAllowed: "" } });

  function drag(company: string, stage: string) {
    fireEvent.dragStart(tile(company), transfer());
    fireEvent.dragEnter(column(stage));
    fireEvent.dragOver(column(stage));
    fireEvent.drop(column(stage));
  }

  /** jsdom drops relatedTarget from drag events, so it is added by hand. */
  function leave(from: Element, to: Element) {
    const event = createEvent.dragLeave(from);
    Object.defineProperty(event, "relatedTarget", { value: to });
    fireEvent(from, event);
  }

  function renderDeals(...deals: Opportunity[]) {
    render(<App initialOpportunities={deals} initialActions={[]} today={today} />);
  }

  const expectHighlight = (stage: string, highlighted: boolean) => {
    expect(column(stage).classList.contains("stage-target")).toBe(highlighted);
    expect(within(column(stage)).queryByText("Drop here") !== null).toBe(highlighted);
  };

  it("AC1: shows the five columns in order with their meaning", () => {
    renderDeals();

    const expected = [
      ["Lead", "First interest"],
      ["Qualified", "Need confirmed"],
      ["Proposal", "Offer sent"],
      ["Negotiation", "Agreeing on terms"],
      ["Won", "Last 90 days"],
    ] as const;
    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings.slice(0, 5).map((heading) => heading.textContent)).toEqual(
      expected.map(([name]) => name),
    );
    for (const [name, meaning] of expected) {
      expect(column(name)).toHaveTextContent(meaning);
    }
  });

  it("AC2: lists recently won deals with number, total and close label", () => {
    renderDeals(opportunityIn("o1", "won", 50000));

    const won = column("Won");
    expect(within(won).getByRole("article", { name: "Company o1" })).toBeVisible();
    expect(won).toHaveTextContent("1 deal");
    expect(won).toHaveTextContent("€50,000");
    expect(within(won).getByText("Closed")).toBeVisible();
    expect(within(won).queryByText("Expected close")).not.toBeInTheDocument();
  });

  it("AC2: says that nothing was won in the last 90 days", () => {
    renderDeals({ ...opportunityIn("o1", "won", 50000), closeDate: "2025-10-01" });

    expect(column("Won")).toHaveTextContent("Nothing in this stage.");
  });

  it("AC3: fades the dragged tile and highlights the column under the pointer", () => {
    renderDeals(opportunityIn("o1", "lead", 1000), opportunityIn("o2", "proposal", 2000));
    const dragged = tile("Company o1");
    expect(dragged).toHaveAttribute("draggable", "true");

    fireEvent.dragStart(dragged, transfer());
    expect(dragged).toHaveClass("opportunity-dragged");
    fireEvent.dragEnter(column("Lead"));
    fireEvent.dragOver(column("Lead"));
    expectHighlight("Lead", false);

    fireEvent.dragEnter(column("Proposal"));
    expectHighlight("Proposal", true);
    // Browsers fire dragenter on the new element before dragleave on the old one.
    fireEvent.dragEnter(tile("Company o2"));
    leave(column("Proposal"), tile("Company o2"));
    expectHighlight("Proposal", true);

    leave(column("Proposal"), document.body);
    expectHighlight("Proposal", false);

    fireEvent.dragOver(column("Proposal"));
    fireEvent.dragEnd(dragged);
    expectHighlight("Proposal", false);
    expect(dragged).not.toHaveClass("opportunity-dragged");

    drag("Company o1", "Proposal");
    expectHighlight("Proposal", false);
    expect(tile("Company o1")).not.toHaveClass("opportunity-dragged");
  });

  it("AC4: moves a deal across several stages and updates the key figures", () => {
    renderDeals(opportunityIn("o1", "lead", 200000));
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€20,000");

    drag("Company o1", "Negotiation");

    expect(column("Negotiation")).toContainElement(tile("Company o1"));
    expect(column("Lead")).toHaveTextContent("Nothing in this stage.");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€160,000");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(tile("Company o1")).toHaveTextContent("Expected close5 Jan");
    expect(tile("Company o1")).toHaveTextContent("Last contact5 Jan");
  });

  it("AC4: keeps a column sorted by value after a drop", () => {
    renderDeals(
      opportunityIn("small", "proposal", 100),
      opportunityIn("large", "proposal", 900),
      opportunityIn("middle", "lead", 500),
    );

    drag("Company middle", "Proposal");

    const names = within(column("Proposal"))
      .getAllByRole("article")
      .map((article) => article.getAttribute("aria-label"));
    expect(names).toEqual(["Company large", "Company middle", "Company small"]);
  });

  it("AC5: closes a deal today when it is dropped on Won and keeps the date afterwards", () => {
    renderDeals(opportunityIn("o1", "proposal", 200000), opportunityIn("o2", "won", 50000));
    const wonFigure = () => keyFigure("Won in the last 90 days");
    expect(wonFigure()).toHaveTextContent("€50,000");
    expect(wonFigure()).toHaveTextContent("1 deal");

    drag("Company o1", "Won");

    expect(wonFigure()).toHaveTextContent("€250,000");
    expect(wonFigure()).toHaveTextContent("2 deals");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€0");
    expect(tile("Company o1")).toHaveTextContent("Closed15 Jan");

    drag("Company o1", "Proposal");

    expect(wonFigure()).toHaveTextContent("€50,000");
    expect(wonFigure()).toHaveTextContent("1 deal");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(tile("Company o1")).toHaveTextContent("Expected close15 Jan");
  });

  it("AC6: changes nothing for a drop on the own column or outside the columns", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);
    const before = screen.getByRole("main").innerHTML;

    drag("Open Company", "Proposal");
    fireEvent.dragEnd(tile("Open Company"));
    expect(screen.getByRole("main").innerHTML).toBe(before);

    fireEvent.dragStart(tile("Open Company"), transfer());
    fireEvent.dragEnd(tile("Open Company"));
    expect(screen.getByRole("main").innerHTML).toBe(before);
  });

  it("AC6: leaves the actions of a moved deal unchanged", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    for (const stage of ["Lead", "Qualified", "Negotiation", "Won"]) {
      drag("Open Company", stage);

      expect(column(stage)).toContainElement(tile("Open Company"));
      expect(tile("Open Company")).toHaveTextContent("Send the offer 1 day overdue");
      const open = within(screen.getByRole("list", { name: "Open actions" }));
      expect(open.getByRole("checkbox", { name: /Send the offer/ })).not.toBeChecked();
    }
  });
});
