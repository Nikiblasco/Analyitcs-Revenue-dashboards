import { getLagosToday } from "../../lib/greeting";
import {
  STATUS_LABEL,
  staleness,
  type StockStatus,
} from "../../lib/stock";

/** "Up to date", or how long ago the newest count was made. */
export function FreshnessChip({ asOf }: { asOf: string | null }) {
  const age = staleness(asOf, getLagosToday());

  if (!age) {
    return null;
  }

  const tone =
    age.level === "fresh"
      ? "ok"
      : age.level === "recent"
        ? "plain"
        : "watch";

  return <span className={`stock-chip stock-chip--${tone}`}>{age.text}</span>;
}

/** Out / Low / Watch / OK. Nothing for drinks that are not selling. */
export function StatusChip({ state }: { state: StockStatus }) {
  if (state === "idle") {
    return null;
  }

  return (
    <span className={`stock-chip stock-chip--${state}`}>
      {STATUS_LABEL[state]}
    </span>
  );
}
