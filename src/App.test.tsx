import { fireEvent, render, screen, within } from "@testing-library/react";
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
  const tileIn = (name: string, company: string) =>
    within(column(name)).queryByRole("article", { name: company });
  const startDrag = (element: HTMLElement) =>
    fireEvent.dragStart(element, { dataTransfer: { setData: vi.fn(), effectAllowed: "" } });

  function drag(company: string, target: string) {
    startDrag(tile(company));
    fireEvent.dragEnter(column(target));
    fireEvent.dragOver(column(target));
    fireEvent.drop(column(target));
  }

  const inProposal = opportunityIn("o1", "proposal", 200000);
  const wonDeal = opportunityIn("o2", "won", 50000);

  function renderBoard(initialOpportunities: Opportunity[], initialActions: Action[] = []) {
    render(
      <App
        initialOpportunities={initialOpportunities}
        initialActions={initialActions}
        today={today}
      />,
    );
  }

  it("AC1: shows five columns in order, each saying what it means", () => {
    renderBoard([]);

    const columns = [
      ["Lead", "First interest"],
      ["Qualified", "Need confirmed"],
      ["Proposal", "Offer sent"],
      ["Negotiation", "Agreeing on terms"],
      ["Won", "Last 90 days"],
    ] as const;
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings.slice(0, 5)).toEqual(columns.map(([name]) => name));
    for (const [name, meaning] of columns) {
      expect(column(name)).toHaveTextContent(meaning);
    }
  });

  it("AC2: lists the won deals with their number and total", () => {
    renderBoard([wonDeal]);

    const header = within(column("Won")).getByRole("heading", { level: 3 }).parentElement;
    expect(header).toHaveTextContent("Won1€50,000");
    expect(tileIn("Won", "Company o2")).toHaveTextContent("Closed5 Jan");
    expect(tile("Company o2")).not.toHaveTextContent("Expected close");
  });

  it("AC2: says that nothing has been won", () => {
    renderBoard([inProposal]);

    expect(column("Won")).toHaveTextContent("Nothing in this stage.");
  });

  it("AC3: fades the dragged tile and highlights the other column under the pointer", () => {
    renderBoard([opportunityIn("o1", "lead", 1000), opportunityIn("o2", "proposal", 2000)]);
    const dragged = tile("Company o1");
    const target = column("Proposal");
    const other = tile("Company o2");

    expect(dragged).toHaveAttribute("draggable", "true");
    startDrag(dragged);
    expect(dragged).toHaveClass("opportunity-dragged");

    fireEvent.dragEnter(column("Lead"));
    fireEvent.dragOver(column("Lead"));
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();

    fireEvent.dragEnter(target);
    expect(target).toHaveClass("stage-over");
    expect(target).toHaveTextContent("Drop here");

    fireEvent.dragEnter(other);
    fireEvent.dragLeave(target);
    expect(target).toHaveTextContent("Drop here");

    fireEvent.dragLeave(other);
    expect(target).not.toHaveClass("stage-over");
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
  });

  it("AC3: removes highlight and fading after a drop", () => {
    renderBoard([opportunityIn("o1", "lead", 1000)]);

    drag("Company o1", "Proposal");

    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(tile("Company o1")).not.toHaveClass("opportunity-dragged");
  });

  it("AC3: removes highlight and fading when dragging is cancelled", () => {
    renderBoard([opportunityIn("o1", "lead", 1000)]);

    startDrag(tile("Company o1"));
    fireEvent.dragEnter(column("Proposal"));
    fireEvent.dragEnd(tile("Company o1"));

    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(tile("Company o1")).not.toHaveClass("opportunity-dragged");
  });

  it("AC4: moves the dropped deal and updates the key figures", () => {
    renderBoard([opportunityIn("o1", "lead", 200000)]);
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€20,000");

    drag("Company o1", "Negotiation");

    expect(tileIn("Negotiation", "Company o1")).toHaveTextContent("Expected close5 Jan");
    expect(tile("Company o1")).toHaveTextContent("Last contact5 Jan");
    expect(tileIn("Lead", "Company o1")).not.toBeInTheDocument();
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€160,000");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
  });

  it("AC5: wins a deal today and takes it back", () => {
    renderBoard([inProposal, wonDeal]);
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("1 deal");

    drag("Company o1", "Won");

    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€250,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("2 deals");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€0");
    expect(tileIn("Won", "Company o1")).toHaveTextContent("Closed15 Jan");

    drag("Company o1", "Proposal");

    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("1 deal");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(tileIn("Proposal", "Company o1")).toHaveTextContent("Expected close15 Jan");
  });

  it("AC6: changes nothing on the own column or outside the columns", () => {
    renderBoard([inProposal, wonDeal]);

    drag("Company o2", "Won");
    startDrag(tile("Company o1"));
    fireEvent.dragEnd(tile("Company o1"));

    expect(tileIn("Won", "Company o2")).toHaveTextContent("Closed5 Jan");
    expect(tileIn("Proposal", "Company o1")).toBeVisible();
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
  });

  it("AC6: leaves the actions of a moved deal unchanged", () => {
    renderBoard(opportunities, actions);

    drag("Open Company", "Won");

    expect(tileIn("Won", "Open Company")).toHaveTextContent("Send the offer 1 day overdue");
    const list = within(screen.getByRole("list", { name: "Open actions" }));
    expect(list.getByRole("checkbox", { name: /Send the offer/ })).not.toBeChecked();
  });
});
