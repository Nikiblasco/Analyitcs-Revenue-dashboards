import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatDayShortMonth, parseYmd } from "../../lib/dates";
import { formatNumber } from "../../lib/format";
import { aggregateSoldPerDay, type StockHistory } from "../../lib/stock";
import { CHART_COLORS, axisTick, gridProps } from "../page/chartTheme";
import { useTextScale } from "../../textScale";
import StockChartTip from "./StockChartTip";

function shortDate(value: string): string {
  const date = parseYmd(value);

  return date ? formatDayShortMonth(date) : value;
}

/** Total units sold on each counted day. Hidden with fewer than 2 counts. */
export default function SoldPerDayCard({
  history,
}: {
  history: StockHistory;
}) {
  const textScale = useTextScale();

  const days = useMemo(
    () => aggregateSoldPerDay(history.rows),
    [history.rows],
  );

  if (days.length < 2) {
    return null;
  }

  const first = days[0];
  const last = days[days.length - 1];

  const best = days.reduce((top, day) => (day.sold > top.sold ? day : top));

  return (
    <section className="ov-card" aria-labelledby="stock-sold-title">
      <h2 className="stock-card-title" id="stock-sold-title">
        Units sold per day (from stock counts)
      </h2>

      <div
        className="stock-chart"
        role="img"
        aria-label={`Units sold on ${days.length} counted days from ${shortDate(first.date)} to ${shortDate(last.date)}. Highest: ${formatNumber(best.sold)} on ${shortDate(best.date)}. Latest: ${formatNumber(last.sold)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={days}
            margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
            barCategoryGap="18%"
            accessibilityLayer={false}
          >
            <CartesianGrid {...gridProps} vertical={false} />

            <XAxis
              dataKey="date"
              tick={axisTick}
              tickFormatter={shortDate}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={18}
            />

            <YAxis
              tick={axisTick}
              tickFormatter={formatNumber}
              tickLine={false}
              axisLine={false}
              width={40 * textScale}
              tickCount={4}
              allowDecimals={false}
            />

            <Tooltip
              cursor={{ fill: CHART_COLORS.sage, fillOpacity: 0.1 }}
              content={<StockChartTip unit="sold" />}
              isAnimationActive={false}
            />

            <Bar
              dataKey="sold"
              fill={CHART_COLORS.sage}
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="stock-note">
        Based on stock counts. It can differ from sales shown on the Bar page.
      </p>
    </section>
  );
}
