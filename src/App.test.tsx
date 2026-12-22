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
  const tile = (name: string) => screen.getByRole("article", { name });
  const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: "" });
  const startDrag = (name: string) =>
    fireEvent.dragStart(tile(name), { dataTransfer: dataTransfer() });
  const leave = (node: Element, relatedTarget: Element) =>
    fireEvent(node, new MouseEvent("dragleave", { bubbles: true, relatedTarget }));

  function drag(name: string, to: string) {
    const dragged = tile(name);
    startDrag(name);
    fireEvent.dragEnter(column(to));
    fireEvent.dragOver(column(to));
    fireEvent.drop(column(to));
    fireEvent.dragEnd(dragged);
  }

  it("AC1: shows five described columns in order, even without deals", () => {
    render(<App initialOpportunities={[]} initialActions={[]} today={today} />);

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
    for (const [name, description] of expected) {
      expect(column(name)).toHaveTextContent(description);
    }
  });

  it("AC2: shows recently won deals with their number, total and close date", () => {
    render(<App initialOpportunities={opportunities} initialActions={[]} today={today} />);

    expect(column("Won")).toHaveTextContent("1 deal");
    expect(column("Won")).toHaveTextContent("€50,000");
    expect(tile("Won Company")).toHaveTextContent("Closed5 Jan");
    expect(tile("Won Company")).not.toHaveTextContent("Expected close");
    expect(tile("Open Company")).toHaveTextContent("Expected close");
  });

  it("AC2: says that nothing was won", () => {
    render(<App initialOpportunities={[]} initialActions={[]} today={today} />);

    expect(column("Won")).toHaveTextContent("Nothing in this stage.");
  });

  it("AC3: fades the dragged tile and highlights the column under the pointer", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);
    const dragged = tile("Open Company");
    expect(dragged).toHaveAttribute("draggable", "true");

    startDrag("Open Company");
    expect(dragged).toHaveClass("opportunity-dragging");

    fireEvent.dragEnter(column("Won"));
    expect(column("Won")).toHaveTextContent("Drop here");
    expect(column("Won")).toHaveClass("stage-target");

    leave(column("Won"), tile("Won Company"));
    expect(column("Won")).toHaveTextContent("Drop here");

    // The next column is entered before the previous one is left.
    fireEvent.dragEnter(column("Lead"));
    leave(column("Won"), column("Lead"));
    expect(column("Lead")).toHaveTextContent("Drop here");
    expect(column("Won")).not.toHaveTextContent("Drop here");

    leave(column("Lead"), document.body);
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();

    fireEvent.dragOver(column("Proposal"));
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();

    fireEvent.dragOver(column("Lead"));
    fireEvent.dragEnd(dragged);
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(dragged).not.toHaveClass("opportunity-dragging");
  });

  it("AC3: removes the highlight after the drop", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    startDrag("Open Company");
    fireEvent.dragOver(column("Lead"));
    fireEvent.drop(column("Lead"));

    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(tile("Open Company")).not.toHaveClass("opportunity-dragging");
  });

  it("AC4: moves a deal across several stages and updates the key figures", () => {
    render(
      <App
        initialOpportunities={[opportunityIn("o1", "lead", 200000)]}
        initialActions={[]}
        today={today}
      />,
    );
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€20,000");

    drag("Company o1", "Negotiation");

    expect(column("Negotiation")).toContainElement(tile("Company o1"));
    expect(column("Lead")).toHaveTextContent("Nothing in this stage.");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€160,000");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(tile("Company o1")).toHaveTextContent("Expected close5 Jan");
    expect(tile("Company o1")).toHaveTextContent("Last contact5 Jan");
  });

  it("AC5: wins a deal as of today and can take it back", () => {
    render(<App initialOpportunities={opportunities} initialActions={[]} today={today} />);

    drag("Open Company", "Won");

    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€250,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("2 deals");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€0");
    expect(tile("Open Company")).toHaveTextContent("Closed15 Jan");

    drag("Open Company", "Proposal");

    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("1 deal");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(tile("Open Company")).toHaveTextContent("Expected close15 Jan");
  });

  it("AC6: changes nothing on the own column or outside the columns", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    drag("Won Company", "Won");
    expect(tile("Won Company")).toHaveTextContent("Closed5 Jan");

    startDrag("Open Company");
    fireEvent.drop(document.body);
    fireEvent.dragEnd(tile("Open Company"));
    expect(column("Proposal")).toContainElement(tile("Open Company"));
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
  });

  it("AC6: leaves the actions of a won deal unchanged", () => {
    render(<App initialOpportunities={opportunities} initialActions={actions} today={today} />);

    drag("Open Company", "Won");

    expect(tile("Open Company")).toHaveTextContent("Send the offer 1 day overdue");
    const open = within(screen.getByRole("list", { name: "Open actions" }));
    expect(open.getByRole("checkbox", { name: /Send the offer/ })).not.toBeChecked();
  });
});
