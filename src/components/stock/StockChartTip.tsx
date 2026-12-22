import { formatWeekdayDate, parseYmd } from "../../lib/dates";
import { formatNumber } from "../../lib/format";
import { getLagosToday } from "../../lib/greeting";

type StockChartTipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: unknown;
  /** Word after the number: "sold", "in stock". */
  unit: string;
};

/** Dark ink tooltip: the count date and the number. */
export default function StockChartTip({
  active,
  payload,
  label,
  unit,
}: StockChartTipProps) {
  const value = payload?.[0]?.value;
  const date = parseYmd(typeof label === "string" ? label : null);

  if (!active || typeof value !== "number" || !date) {
    return null;
  }

  return (
    <div className="chart-tip">
      <span className="chart-tip__date">
        {formatWeekdayDate(date, getLagosToday())}
      </span>
      <span className="chart-tip__value">
        {formatNumber(value)} {unit}
      </span>
    </div>
  );
}
