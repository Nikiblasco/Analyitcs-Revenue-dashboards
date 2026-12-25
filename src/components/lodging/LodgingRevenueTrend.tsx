import {
  ArrowDownRight,
  ArrowUpRight,
  BedDouble,
  CalendarDays,
  Minus,
  TrendingUp,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAnalytics } from "../../context/AnalyticsContext";
import { periodDayCount } from "../../lib/dates";
import { getLagosToday } from "../../lib/greeting";
import { formatNaira, formatCompactNaira } from "../../lib/format";
import { NOT_AVAILABLE } from "../../lib/periods";
import { useTextScale } from "../../textScale";
import {
  sinceLabel,
  yearToDateNote,
} from "../../lib/yearToDate";
import { useYearToDate } from "../page/useYearToDate";
import { axisTick, gridProps } from "../page/chartTheme";

function formatPercentage(
  value: number,
): string {
  return `${Math.abs(value).toFixed(1)}%`;
}

function getLodgingRevenue(
  data:
    | {
        lodgingRevenue?: number;
        revenueSources?: {
          lodging?: number;
        };
      }
    | undefined,
): number {
  return (
    data?.revenueSources?.lodging ??
    data?.lodgingRevenue ??
    0
  );
}

type TrendDirection =
  | "increase"
  | "decrease"
  | "stable";

function getTrendDirection(
  value: number,
): TrendDirection {
  if (value > 0) {
    return "increase";
  }

  if (value < 0) {
    return "decrease";
  }

  return "stable";
}

function RevenueTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    value?: number;
  }>;
  label?: string;
}) {
  if (
    !active ||
    !payload ||
    payload.length === 0
  ) {
    return null;
  }

  const revenue = Number(
    payload[0]?.value ?? 0,
  );

  return (
    <div className="lodging-chart-tooltip">
      <span>{label}</span>
      <strong>{formatNaira(revenue)}</strong>
    </div>
  );
}

export default function LodgingRevenueTrend() {
  const {
    currentPeriod,
    previousPeriod,
    monthlyLodgingRevenue,
    yearStatus,
  } = useAnalytics();

  const yearToDate = useYearToDate();
  const textScale = useTextScale();

  const currentLodgingRevenue =
    getLodgingRevenue(
      currentPeriod?.data,
    );

  const previousLodgingRevenue =
    getLodgingRevenue(
      previousPeriod?.data,
    );

  const revenueChangePercent =
    previousLodgingRevenue > 0
      ? ((currentLodgingRevenue -
          previousLodgingRevenue) /
          previousLodgingRevenue) *
        100
      : previousPeriod && currentLodgingRevenue > 0
        ? 100
        : 0;

  const trendDirection =
    getTrendDirection(
      revenueChangePercent,
    );

  const periodDays = periodDayCount(
    currentPeriod?.start,
    currentPeriod?.end,
  );

  const averageDailyRevenue =
    periodDays > 0
      ? currentLodgingRevenue / periodDays
      : 0;

  /*
   * "This year" and "this month" are the Africa/Lagos calendar date (the same
   * helper the Overview uses), never the device clock.
   */
  const lagosToday = getLagosToday();

  const currentYear = lagosToday.year;

  const currentMonthIndex = lagosToday.month - 1;

  /*
   * Same monthly lodging figures the chart below plots, summed by the shared
   * year-to-date helper (src/lib/yearToDate.ts).
   */
  const yearToDateRevenue =
    yearToDate?.lodging?.amount ?? 0;

  const yearToDateNoteText =
    yearToDate?.lodging
      ? yearToDateNote(
          yearToDate.lodging,
          yearToDate.year,
        )
      : null;

  const chartData =
    monthlyLodgingRevenue.map(
      (month) => ({
        month: month.month,
        revenue: month.revenue,
      }),
    );
    const completedMonths =
  chartData.slice(0, currentMonthIndex + 1);
   const bestMonth =
  completedMonths.length > 0
    ? completedMonths.reduce((best, month) =>
        month.revenue > best.revenue
          ? month
          : best
      )
    : null;

const lowestMonth =
  completedMonths.length > 0
    ? completedMonths.reduce((lowest, month) =>
        month.revenue < lowest.revenue
          ? month
          : lowest
      )
    : null;
    const hasRevenue =
  chartData.some(
    (month) => month.revenue > 0
  );


  if (yearStatus === "loading") {
    return (
      <section className="lodging-revenue-section">
        <div className="lodging-section-heading">
          <div>
            <span className="lodging-section-eyebrow">
              Revenue analysis
            </span>

            <h2>Lodging Revenue Trend</h2>

            <p>
              Loading accommodation revenue
              performance…
            </p>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <TrendingUp size={19} />
          </span>
        </div>

        <div className="lodging-revenue-loading">
          <div className="lodging-loading-card" />
          <div className="lodging-loading-card" />
          <div className="lodging-loading-card" />
          <div className="lodging-loading-chart" />
        </div>
      </section>
    );
  }

  if (yearStatus === "failed") {
    return (
      <section className="lodging-revenue-section">
        <div className="lodging-section-heading">
          <div>
            <span className="lodging-section-eyebrow">
              Revenue analysis
            </span>

            <h2>Lodging Revenue Trend</h2>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <TrendingUp size={19} />
          </span>
        </div>

        <div className="lodging-revenue-error">
          <strong>
            Unable to load lodging revenue
          </strong>

          <p>
            The monthly figures could not be loaded.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="lodging-revenue-section">
      <div className="lodging-section-heading">
        <div>
          <span className="lodging-section-eyebrow">
            Revenue analysis
          </span>

          <h2>Lodging Revenue Trend</h2>

          <p>
            Accommodation revenue performance
            for {currentYear}.
          </p>
        </div>

        <div className="lodging-period-badge">
          <CalendarDays size={16} />

          <span>
            {currentPeriod?.label ??
              "Current period"}
          </span>
        </div>
      <span className="icon-bubble" aria-hidden="true">
            <TrendingUp size={19} />
          </span>
        </div>

      <div className="lodging-revenue-summary-grid">
        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            <BedDouble size={19} />
          </div>

          <div>
            <span>Current period</span>

            <strong>
              {formatNaira(
                currentLodgingRevenue,
              )}
            </strong>

            <small>
              {currentPeriod?.label ??
                "Selected period"}
            </small>
          </div>
        </article>

        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            <CalendarDays size={19} />
          </div>

          <div>
            <span>Previous period</span>

            <strong>
              {previousPeriod
                ? formatNaira(previousLodgingRevenue)
                : NOT_AVAILABLE}
            </strong>

            <small>
              {previousPeriod?.label ??
                "Previous month"}
            </small>
          </div>
        </article>

        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            {trendDirection === "increase" ? (
              <ArrowUpRight size={19} />
            ) : trendDirection ===
              "decrease" ? (
              <ArrowDownRight size={19} />
            ) : (
              <Minus size={19} />
            )}
          </div>

          <div>
            <span>Month-over-month</span>

            <strong
              className={`lodging-trend-value lodging-trend-${trendDirection}`}
            >
              {trendDirection === "increase"
                ? "+"
                : trendDirection ===
                    "decrease"
                  ? "−"
                  : ""}
              {previousPeriod
                ? formatPercentage(revenueChangePercent)
                : NOT_AVAILABLE}
            </strong>

            <small>
              Compared with{" "}
              {previousPeriod?.label ??
                "the previous period"}
            </small>
          </div>
        </article>

        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            <TrendingUp size={19} />
          </div>

          <div>
            <span>Average daily revenue</span>
            <strong>
              {formatNaira(
                averageDailyRevenue,
              )}
            </strong>

            <small>
              Across {periodDays}{" "}
              {periodDays === 1
                ? "day"
                : "days"}
            </small>
          </div>
        </article>

        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            <TrendingUp size={19} />
          </div>

          <div>
            <span>Best month</span>

            <strong>
              {bestMonth
                ? bestMonth.month
                : "--"}
            </strong>

            <small>
              {bestMonth
                ? formatNaira(bestMonth.revenue)
                : "No revenue"}
            </small>
          </div>
        </article>
        <article className="lodging-revenue-summary-card">
          <div className="lodging-summary-icon">
            <ArrowDownRight size={19} />
          </div>

          <div>
            <span>Lowest month</span>

            <strong>
              {lowestMonth
                ? lowestMonth.month
                : "--"}
            </strong>

            <small>
              {lowestMonth
                ? formatNaira(lowestMonth.revenue)
                : "No revenue"}
            </small>
          </div>
        </article>
      </div>

      <div className="lodging-revenue-chart-card">
        <div className="lodging-chart-header">
          <div>
            <span>
              Monthly lodging revenue
            </span>

            <strong>
              {formatNaira(
                yearToDateRevenue,
              )}
            </strong>

            <small>
              {yearToDate
                ? `${sinceLabel(yearToDate.year)}: accommodation revenue`
                : "Year-to-date accommodation revenue"}
            </small>

            {yearToDateNoteText && (
              <small className="lodging-ytd-note">
                {yearToDateNoteText}
              </small>
            )}
          </div>

          <div className="lodging-chart-status">
            <span className="lodging-chart-status-dot" />

            Live hotel data
          </div>
        </div>

        <div className="lodging-chart-container">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            {!hasRevenue && (
  <div className="lodging-empty-state">
    <h3>No lodging revenue yet</h3>

    <p>
      Monthly accommodation revenue
      will appear automatically as
      bookings are recorded.
    </p>
  </div>
)}
            <AreaChart
              data={chartData}
              margin={{
                top: 16,
                right: 12,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient
                  id="lodgingRevenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="currentColor"
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="95%"
                    stopColor="currentColor"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                {...gridProps}
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={axisTick}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={axisTick}
                width={72 * textScale}
                tickFormatter={
                  formatCompactNaira
                }
              />

              <Tooltip
                content={
                  <RevenueTooltip />
                }
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="currentColor"
                strokeWidth={3}
                fill="url(#lodgingRevenueGradient)"
                activeDot={{
                  r: 5,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}