import { X } from "lucide-react";
import { useEffect, useId, useMemo, useRef } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  formatDayShortMonth,
  formatWeekdayDate,
  parseYmd,
} from "../../lib/dates";
import { useBackToClose } from "../../hooks/useBackToClose";
import { formatAxisNumber, formatNumber } from "../../lib/format";
import { getLagosToday } from "../../lib/greeting";
import {
  daysLeftText,
  sellsText,
  seriesForDrink,
  type StockHistory,
  type StockRow,
} from "../../lib/stock";
import {
  CHART_COLORS,
  activeDot,
  axisTick,
  gridProps,
} from "../page/chartTheme";
import { useTextScale } from "../../textScale";
import StockChartTip from "./StockChartTip";
import { StatusChip } from "./StockChips";

const TABLE_COUNTS = 14;

function shortDate(value: string): string {
  const date = parseYmd(value);

  return date ? formatDayShortMonth(date) : value;
}

type DrinkSheetProps = {
  row: StockRow;
  history: StockHistory;
  onClose: () => void;
};

/*
 * One drink in detail: a bottom sheet on phones, a side panel from 700px up
 * (CSS only). A native modal <dialog>, so the browser keeps the focus inside,
 * makes the page behind it inert and closes it with Esc.
 */
export default function DrinkSheet({
  row,
  history,
  onClose,
}: DrinkSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const gradientId = useId();
  const textScale = useTextScale();

  const counts = useMemo(
    () => seriesForDrink(history.rows, row.drinkName),
    [history.rows, row.drinkName],
  );

  // "1.1B" and "750.5K" need a little more room than "1,200".
  const hasLargeCounts = counts.some((count) => count.closing >= 10_000);

  const recent = counts.slice(-TABLE_COUNTS).reverse();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    // The page behind must not scroll; keep its width when the scrollbar goes.
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;

    root.style.overflow = "hidden";
    root.style.paddingRight = `${scrollbar}px`;

    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }, []);

  const close = () => dialogRef.current?.close();

  useBackToClose(true, close);

  return (
    <dialog
      ref={dialogRef}
      className="drink-sheet"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // The content fills the dialog, so this is a tap on the backdrop.
        if (event.target === event.currentTarget) {
          close();
        }
      }}
    >
      <div className="drink-sheet__body">
        <header className="drink-sheet__head">
          <h2 className="drink-sheet__title" id={titleId}>
            {row.drinkName}
          </h2>

          <button
            type="button"
            className="drink-sheet__close"
            aria-label="Close"
            onClick={close}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="drink-sheet__summary">
          <p className="stock-item__count">
            <strong>{formatNumber(row.closing)}</strong> In stock
          </p>
          <StatusChip state={row.state} />
          <p className="drink-sheet__facts">
            {[sellsText(row), daysLeftText(row)].filter(Boolean).join(" · ")}
          </p>
        </div>

        {counts.length >= 2 && (
          <section>
            <h3 className="ov-label">In stock over time</h3>

            <div
              className="stock-chart stock-chart--small"
              role="img"
              aria-label={`In stock from ${shortDate(counts[0].stockDate)} to ${shortDate(counts[counts.length - 1].stockDate)}. The latest counts are in the table below.`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={counts}
                  margin={{
                    top: 8,
                    // Room for half of the last date.
                    right: 8 + (textScale - 1) * 20,
                    bottom: 0,
                    left: 0,
                  }}
                  accessibilityLayer={false}
                >
                  <defs>
                    <linearGradient
                      id={gradientId}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor={CHART_COLORS.sage}
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="100%"
                        stopColor={CHART_COLORS.sage}
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid {...gridProps} vertical={false} />

                  <XAxis
                    dataKey="stockDate"
                    tick={axisTick}
                    tickFormatter={shortDate}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={24}
                  />

                  <YAxis
                    tick={axisTick}
                    tickFormatter={formatAxisNumber}
                    tickLine={false}
                    axisLine={false}
                    width={(hasLargeCounts ? 46 : 36) * textScale}
                    tickCount={4}
                    allowDecimals={false}
                  />

                  <Tooltip
                    cursor={{
                      stroke: CHART_COLORS.sage,
                      strokeDasharray: "3 4",
                    }}
                    content={<StockChartTip unit="in stock" />}
                    isAnimationActive={false}
                  />

                  <Area
                    type="linear"
                    dataKey="closing"
                    stroke={CHART_COLORS.sage}
                    strokeWidth={2}
                    fill={`url(#${gradientId})`}
                    dot={false}
                    activeDot={activeDot}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {recent.length > 0 ? (
          <section>
            <h3 className="ov-label">
              {recent.length === 1
                ? "Last count"
                : `Last ${recent.length} counts`}
            </h3>

            <table className="stock-table drink-sheet__table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col" className="is-number">
                    Opening
                  </th>
                  <th scope="col" className="is-number">
                    Received
                  </th>
                  <th scope="col" className="is-number">
                    Sold
                  </th>
                  <th scope="col" className="is-number">
                    In stock
                  </th>
                </tr>
              </thead>

              <tbody>
                {recent.map((count) => {
                  const date = parseYmd(count.stockDate);

                  return (
                    <tr key={count.stockDate}>
                      <th scope="row">
                        {date
                          ? formatWeekdayDate(date, getLagosToday())
                          : count.stockDate}
                      </th>
                      <td className="is-number">
                        {formatNumber(count.opening)}
                      </td>
                      <td className="is-number">
                        {formatNumber(count.received)}
                      </td>
                      <td className="is-number">
                        {formatNumber(count.sold)}
                      </td>
                      <td className="is-number">
                        <strong>{formatNumber(count.closing)}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        ) : (
          <p className="ov-empty">
            No recent counts recorded for this drink.
          </p>
        )}
      </div>
    </dialog>
  );
}
