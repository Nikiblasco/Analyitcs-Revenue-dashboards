import { Link } from "react-router-dom";

import { formatWeekdayDate, parseYmd } from "../../lib/dates";
import { formatNumber } from "../../lib/format";
import { getLagosToday } from "../../lib/greeting";
import {
  attentionSummary,
  buildRows,
  daysLeftText,
  needsAttention,
  overviewRows,
  sortRows,
  type StockLatest,
} from "../../lib/stock";
import LongName from "../LongName";
import { FreshnessChip } from "../stock/StockChips";

const ATTENTION_ROWS = 5;
const HEALTHY_ROWS = 3;

/** Overview: what is about to run out, then what already has. */
export default function BarStockCard({ stock }: { stock: StockLatest }) {
  const rows = buildRows(stock.drinks);
  const isHealthy = !rows.some(needsAttention);

  const shown = isHealthy
    ? sortRows(rows, "attention")
        .filter((row) => row.state !== "idle")
        .slice(0, HEALTHY_ROWS)
    : overviewRows(rows, ATTENTION_ROWS);

  const counted = parseYmd(stock.asOf);

  return (
    <section className="ov-card stock-mini" aria-labelledby="bar-stock-title">
      <h2 className="ov-label" id="bar-stock-title">
        Bar stock
      </h2>

      <p className="latest__sub">
        {isHealthy ? "Stock looks healthy" : attentionSummary(rows)}
      </p>

      <ul className="latest__list">
        {shown.map((row) => (
          <li className="stock-mini__row" key={row.drinkName}>
            <span className="stock-mini__name">
              <LongName name={row.drinkName} />
            </span>

            <span className="stock-mini__count">
              <strong>{formatNumber(row.closing)}</strong> In stock
            </span>

            <span className={`stock-chip stock-chip--${row.state}`}>
              {daysLeftText(row) ?? "Out"}
            </span>
          </li>
        ))}
      </ul>

      <footer className="stock-mini__foot">
        {counted && (
          <span>Counted {formatWeekdayDate(counted, getLagosToday())}</span>
        )}
        <FreshnessChip asOf={stock.asOf} />
        <Link className="stock-mini__link" to="/stock">
          See all stock
        </Link>
      </footer>
    </section>
  );
}
