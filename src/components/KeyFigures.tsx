import { openActions, urgencyOf } from "../domain/actions";
import { formatCount, formatMoney } from "../domain/format";
import {
  forecastShare,
  openOpportunities,
  totalValue,
  weightedForecast,
  wonWithin,
} from "../domain/pipeline";
import type { Action, Opportunity } from "../domain/types";
import { KeyFigure } from "./KeyFigure";

const WON_PERIOD_DAYS = 90;

interface KeyFiguresProps {
  opportunities: Opportunity[];
  actions: Action[];
  today: string;
}

export function KeyFigures({ opportunities, actions, today }: KeyFiguresProps) {
  const open = openOpportunities(opportunities);
  const leads = open.filter(({ stage }) => stage === "lead").length;
  const share = forecastShare(opportunities);
  const won = wonWithin(opportunities, WON_PERIOD_DAYS, today);
  const urgencies = openActions(actions).map((action) => urgencyOf(action, today));
  const overdue = urgencies.filter((urgency) => urgency === "overdue").length;
  const dueToday = urgencies.filter((urgency) => urgency === "today").length;

  return (
    <dl className="key-figures" aria-label="Key figures">
      <KeyFigure
        label="Open pipeline"
        value={formatMoney(totalValue(open))}
        note={`${formatCount(leads, "lead")}, ${formatCount(open.length - leads, "opportunity", "opportunities")}`}
      />
      <KeyFigure
        label="Weighted forecast"
        value={formatMoney(weightedForecast(opportunities))}
        note={share === null ? "No open pipeline" : `${share}% of the open pipeline`}
      />
      <KeyFigure
        label={`Won in the last ${WON_PERIOD_DAYS} days`}
        value={formatMoney(totalValue(won))}
        note={formatCount(won.length, "deal")}
      />
      <KeyFigure
        label="Actions due"
        value={String(overdue + dueToday)}
        note={`${overdue} overdue, ${dueToday} today`}
      />
    </dl>
  );
}
