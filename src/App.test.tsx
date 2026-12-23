import { act, fireEvent, render, screen, within } from "@testing-library/react";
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
    expect(won.getByRole("article", { name: "Won Company" })).toHaveTextContent("€50,000");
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
});

describe("App: moving deals", () => {
  const openDeal: Opportunity = {
    id: "o1",
    company: "Open Company",
    title: "New portal",
    stage: "lead",
    value: 200000,
    owner: "Test Owner",
    closeDate: "2026-02-20",
    lastContact: "2026-01-10",
  };
  const wonDeal: Opportunity = {
    id: "o2",
    company: "Won Company",
    title: "New shop",
    stage: "won",
    value: 50000,
    owner: "Test Owner",
    closeDate: "2026-01-05",
    lastContact: "2026-01-05",
  };

  const renderApp = (deals: Opportunity[] = [openDeal, wonDeal]) =>
    render(<App initialOpportunities={deals} initialActions={actions} today={today} />);

  const column = (name: string) => screen.getByRole("region", { name });
  const tile = (name = "Open Company") => screen.getByRole("article", { name });
  const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: "", dropEffect: "" });

  const startDrag = (name?: string) =>
    fireEvent.dragStart(tile(name), { dataTransfer: dataTransfer() });

  const leave = (from: Element, to: Element) =>
    fireEvent(from, new MouseEvent("dragleave", { bubbles: true, relatedTarget: to }));

  function drag(stage: string, name?: string) {
    startDrag(name);
    fireEvent.dragEnter(column(stage), { dataTransfer: dataTransfer() });
    fireEvent.drop(column(stage), { dataTransfer: dataTransfer() });
  }

  async function move(stage: string, comment: string) {
    const user = userEvent.setup();
    drag(stage);
    await user.type(screen.getByLabelText("Comment"), comment);
    await user.click(screen.getByRole("button", { name: "Move deal" }));
  }

  const expectUnmoved = () => {
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(column("Lead")).getByRole("article", { name: "Open Company" })).toHaveTextContent(
      "Last contact10 Jan",
    );
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€20,000");
  };

  it("AC1: shows five columns in order, Won with number, total and close date", () => {
    renderApp();

    expect(screen.getAllByRole("heading", { level: 3 }).slice(0, 5)).toEqual(
      ["Lead", "Qualified", "Proposal", "Negotiation", "Won"].map((name) =>
        screen.getByRole("heading", { level: 3, name }),
      ),
    );
    const won = column("Won");
    expect(won).toHaveTextContent("Won1€50,000");
    expect(won).toHaveTextContent("Closed5 Jan");
    expect(won).not.toHaveTextContent("Expected close");
    expect(column("Lead")).toHaveTextContent("Expected close20 Feb");
  });

  it("AC1: says that nothing is in Won without recently won deals", () => {
    renderApp([openDeal, { ...wonDeal, closeDate: "2025-10-16" }]);

    expect(column("Won")).toHaveTextContent("Nothing in this stage.");
  });

  it("AC2: highlights the column under a dragged tile until the pointer leaves", () => {
    renderApp();
    expect(tile()).toHaveAttribute("draggable", "true");

    startDrag();
    expect(tile()).toHaveClass("opportunity-dragged");

    const target = column("Negotiation");
    fireEvent.dragEnter(target, { dataTransfer: dataTransfer() });
    expect(target).toHaveClass("stage-target");
    expect(within(target).getByText("Drop here")).toBeVisible();

    const inside = within(target).getByText("Nothing in this stage.");
    fireEvent.dragEnter(inside, { dataTransfer: dataTransfer() });
    leave(target, inside);
    expect(within(target).getByText("Drop here")).toBeVisible();

    leave(inside, column("Lead"));
    expect(target).not.toHaveClass("stage-target");
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
  });

  it("AC2: ends highlighting and fading when dragging is cancelled or dropped", () => {
    renderApp();

    startDrag();
    fireEvent.dragOver(column("Proposal"), { dataTransfer: dataTransfer() });
    fireEvent.dragEnd(tile(), { dataTransfer: dataTransfer() });
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(tile()).not.toHaveClass("opportunity-dragged");
    expectUnmoved();

    drag("Proposal");
    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expect(tile()).not.toHaveClass("opportunity-dragged");
  });

  it("AC2: ignores the deal's own column", () => {
    renderApp();

    drag("Lead");

    expect(screen.queryByText("Drop here")).not.toBeInTheDocument();
    expectUnmoved();
  });

  it("AC3: previews only what will change and changes nothing yet", () => {
    renderApp();

    drag("Negotiation");

    const dialog = within(screen.getByRole("dialog", { name: "Move Open Company to Negotiation" }));
    expect(dialog.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Stage: Lead → Negotiation",
      "Last contact: 10 Jan → 15 Jan",
    ]);
    expect(within(column("Lead")).getByRole("article", { name: "Open Company" })).toBeVisible();
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€20,000");
  });

  it("AC4: requires a comment", async () => {
    const user = userEvent.setup();
    renderApp();
    drag("Negotiation");

    const comment = screen.getByLabelText("Comment");
    const confirm = screen.getByRole("button", { name: "Move deal" });
    expect(comment).toHaveFocus();
    expect(comment).toHaveAttribute("maxlength", "200");
    expect(confirm).toBeDisabled();
    await user.type(comment, "   ");
    expect(confirm).toBeDisabled();
    await user.type(comment, "x");
    expect(confirm).toBeEnabled();
  });

  it("AC4: changes nothing when cancelled", async () => {
    const user = userEvent.setup();
    renderApp();
    drag("Negotiation");

    await user.type(screen.getByLabelText("Comment"), "Never mind");
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expectUnmoved();
  });

  it("AC4: changes nothing when closed with Escape", () => {
    renderApp();
    drag("Negotiation");

    // jsdom does not close a dialog on Escape, so close it as the browser would.
    act(() => screen.getByRole<HTMLDialogElement>("dialog").close());

    expectUnmoved();
  });

  it("AC5: moves the deal, shows the latest reason and updates the figures", async () => {
    renderApp();
    expect(tile()).not.toHaveTextContent(" to ");

    await move("Negotiation", " Budget approved ");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(column("Lead")).queryByRole("article")).not.toBeInTheDocument();
    expect(
      within(column("Negotiation")).getByRole("article", { name: "Open Company" }),
    ).toBeVisible();
    expect(tile()).toHaveTextContent("Last contact15 Jan");
    expect(tile()).toHaveTextContent("Expected close20 Feb");
    expect(within(tile()).getByText("Lead to Negotiation, 15 Jan: Budget approved")).toBeVisible();
    expect(tile("Won Company")).not.toHaveTextContent("15 Jan");
    expect(keyFigure("Weighted forecast")).toHaveTextContent("€160,000");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");

    await move("Qualified", "Budget cut");

    expect(within(column("Qualified")).getByRole("article")).toBe(tile());
    expect(tile()).toHaveTextContent("Negotiation to Qualified, 15 Jan: Budget cut");
    expect(tile()).not.toHaveTextContent("Budget approved");
  });

  it("AC6: wins a deal and takes it back", async () => {
    const user = userEvent.setup();
    renderApp();
    drag("Won");

    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Stage: Lead → Won",
      "Last contact: 10 Jan → 15 Jan",
      "Close date: 20 Feb → 15 Jan",
    ]);
    await user.type(screen.getByLabelText("Comment"), "Signed");
    await user.click(screen.getByRole("button", { name: "Move deal" }));

    const nextActions = () => screen.getByRole("list", { name: "Open actions" });
    expect(tile()).toHaveTextContent("Closed15 Jan");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€250,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("2 deals");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€0");
    expect(nextActions()).toHaveTextContent("Send the offer");

    await move("Lead", "Contract withdrawn");

    expect(within(column("Lead")).getByRole("article", { name: "Open Company" })).toBeVisible();
    expect(tile()).toHaveTextContent("Expected close15 Jan");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("€50,000");
    expect(keyFigure("Won in the last 90 days")).toHaveTextContent("1 deal");
    expect(keyFigure("Open pipeline")).toHaveTextContent("€200,000");
    expect(nextActions()).toHaveTextContent("Send the offer");
  });
});
