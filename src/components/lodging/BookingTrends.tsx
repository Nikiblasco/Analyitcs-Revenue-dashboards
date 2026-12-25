import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarCheck,
  Clock3,
  Minus,
  ReceiptText,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { TOTAL_ROOMS } from "../../config";
import {
  useAnalytics,
  type DailyRevenuePoint,
} from "../../context/AnalyticsContext";
import { formatDayMonth, formatShortDate, parseYmd } from "../../lib/dates";
import { formatNaira } from "../../lib/format";
import { NOT_AVAILABLE } from "../../lib/periods";
import { useTextScale } from "../../textScale";
import {
  CHART_COLORS,
  axisTick,
  gridProps,
} from "../page/chartTheme";

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
  }).format(value);
}

function formatPercent(value: number): string {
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

type NightsPoint = {
  label: string;
  /** "12 December" for the tooltip. */
  longLabel: string;
  roomNights: number;
};

/** Room-nights per day from the daily series. Dates are split, never parsed. */
function toNightsPoints(
  daily: DailyRevenuePoint[] | undefined,
): NightsPoint[] {
  if (!Array.isArray(daily)) {
    return [];
  }

  const points: NightsPoint[] = [];

  for (const day of daily) {
    const ymd = parseYmd(day.date);

    if (ymd) {
      points.push({
        label: formatShortDate(ymd),
        longLabel: formatDayMonth(ymd),
        roomNights: Number(day.roomNights) || 0,
      });
    }
  }

  return points;
}

type NightsTooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: NightsPoint }>;
};

function NightsTooltip({ active, payload }: NightsTooltipProps) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="lodging-chart-tooltip" role="status">
      <span>{point.longLabel}</span>
      <strong>
        {point.roomNights} of {TOTAL_ROOMS} rooms occupied
      </strong>
    </div>
  );
}

/*
 * Rooms occupied each night, as bars, from the existing daily series. The
 * whole card is hidden when the API sent no daily series.
 */
function DailyRoomNights({
  daily,
}: {
  daily: DailyRevenuePoint[] | undefined;
}) {
  const points = toNightsPoints(daily);
  const textScale = useTextScale();

  if (points.length === 0) {
    return null;
  }

  const highest = points.reduce(
    (max, point) => Math.max(max, point.roomNights),
    0,
  );

  const top = Math.max(TOTAL_ROOMS, highest);

  return (
    <div className="booking-trends-chart-card">
      <div className="booking-trends-chart-card__head">
        <span>Daily booking trend</span>

        <h3>Rooms occupied each night</h3>

        <p>
          Room-nights per day out of {TOTAL_ROOMS} rooms.
        </p>
      </div>

      <div
        className="booking-trends-chart"
        role="img"
        aria-label={`Bar chart of rooms occupied each night out of ${TOTAL_ROOMS}, ${points.length} days`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={points}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid vertical={false} {...gridProps} />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={18}
              tickMargin={8}
              tick={axisTick}
            />

            <YAxis
              width={28 * textScale}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              domain={[0, top]}
              tickCount={4}
              tick={axisTick}
            />

            <Tooltip
              content={<NightsTooltip />}
              cursor={{ fill: CHART_COLORS.cursor }}
              isAnimationActive={false}
            />

            <Bar
              dataKey="roomNights"
              fill={CHART_COLORS.sage}
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function BookingTrends() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const currentData = currentPeriod?.data;
  const previousData = previousPeriod?.data;

  const currentBookings =
    currentData?.totalBookings ?? 0;

  const previousBookings =
    previousData?.totalBookings ?? 0;

  const currentRoomNights =
    currentData?.totalRoomNights ?? 0;

  const lodgingRevenue =
    getLodgingRevenue(currentData);

  const averageLengthOfStay =
    currentBookings > 0
      ? currentRoomNights / currentBookings
      : 0;

  const averageBookingValue =
    currentBookings > 0
      ? lodgingRevenue / currentBookings
      : 0;

  // Without the previous period there is no change to report.
  const bookingChange = previousPeriod
    ? currentBookings - previousBookings
    : 0;

  const bookingChangePercent =
    previousBookings > 0
      ? (bookingChange / previousBookings) *
        100
      : previousPeriod && currentBookings > 0
        ? 100
        : 0;

  const trendDirection =
    getTrendDirection(bookingChange);

  if (isLoading) {
    return (
      <section className="booking-trends-section">
        <div className="booking-trends-heading">
          <div>
            <span className="booking-trends-eyebrow">
              Booking analysis
            </span>

            <h2>Booking Trends</h2>

            <p>
              Loading booking performance…
            </p>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <CalendarCheck size={19} />
          </span>
        </div>

        <div className="booking-trends-loading-grid">
          <div className="booking-trends-loading-card" />
          <div className="booking-trends-loading-card" />
          <div className="booking-trends-loading-card" />
          <div className="booking-trends-loading-card" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="booking-trends-section">
        <div className="booking-trends-heading">
          <div>
            <span className="booking-trends-eyebrow">
              Booking analysis
            </span>

            <h2>Booking Trends</h2>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <CalendarCheck size={19} />
          </span>
        </div>

        <div className="booking-trends-error">
          <strong>
            Unable to load booking analytics
          </strong>

          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="booking-trends-section">
      <div className="booking-trends-heading">
        <div>
          <span className="booking-trends-eyebrow">
            Booking analysis
          </span>

          <h2>Booking Trends</h2>

          <p>
            Booking volume, stay length and
            average booking value.
          </p>
        </div>

        <div className="booking-trends-period">
          {currentPeriod?.label ??
            "Current period"}
        </div>
      <span className="icon-bubble" aria-hidden="true">
            <CalendarCheck size={19} />
          </span>
        </div>

      <div className="booking-trends-summary-grid">
        <article className="booking-trends-summary-card">
          <div className="booking-trends-icon">
            <CalendarCheck size={20} />
          </div>

          <div>
            <span>Current bookings</span>

            <strong>{currentBookings}</strong>

            <small>
              {currentPeriod?.label ??
                "Selected period"}
            </small>
          </div>
        </article>

        <article className="booking-trends-summary-card">
          <div className="booking-trends-icon">
            <CalendarCheck size={20} />
          </div>

          <div>
            <span>Previous bookings</span>

            <strong>
              {previousPeriod ? previousBookings : NOT_AVAILABLE}
            </strong>

            <small>
              {previousPeriod?.label ??
                "Previous period"}
            </small>
          </div>
        </article>

        <article className="booking-trends-summary-card">
          <div className="booking-trends-icon">
            {trendDirection === "increase" ? (
              <ArrowUpRight size={20} />
            ) : trendDirection ===
              "decrease" ? (
              <ArrowDownRight size={20} />
            ) : (
              <Minus size={20} />
            )}
          </div>

          <div>
            <span>Booking growth</span>

            <strong
              className={`booking-trend booking-trend-${trendDirection}`}
            >
              {trendDirection === "increase"
                ? "+"
                : trendDirection ===
                    "decrease"
                  ? "−"
                  : ""}
              {previousPeriod
                ? formatPercent(bookingChangePercent)
                : NOT_AVAILABLE}
            </strong>

            <small>
              {Math.abs(bookingChange)}{" "}
              {Math.abs(bookingChange) === 1
                ? "booking"
                : "bookings"}{" "}
              {trendDirection === "increase"
                ? "more"
                : trendDirection ===
                    "decrease"
                  ? "fewer"
                  : "difference"}
            </small>
          </div>
        </article>

        <article className="booking-trends-summary-card">
          <div className="booking-trends-icon">
            <Clock3 size={20} />
          </div>

          <div>
            <span>Average stay</span>

            <strong>
              {formatNumber(
                averageLengthOfStay,
              )}{" "}
              nights
            </strong>

            <small>
              Based on {currentRoomNights} room
              nights
            </small>
          </div>
        </article>
      </div>

      <div className="booking-trends-detail-grid">
        <article className="booking-value-card">
          <div className="booking-value-icon">
            <ReceiptText size={22} />
          </div>

          <div>
            <span>Average booking value</span>

            <strong>
              {formatNaira(
                averageBookingValue,
              )}
            </strong>

            <p>
              Average lodging revenue generated
              per booking during{" "}
              {currentPeriod?.label ??
                "the selected period"}.
            </p>
          </div>
        </article>

        <article className="booking-insight-card">
          <span>Booking insight</span>

          <h3>
            {!previousPeriod
              ? "No comparison available."
              : trendDirection === "increase"
              ? "Booking demand increased."
              : trendDirection === "decrease"
                ? "Booking demand declined."
                : "Booking demand remained stable."}
          </h3>

          <p>
            {!previousPeriod
              ? "The previous period could not be loaded."
              : trendDirection === "increase"
              ? `Bookings increased by ${formatPercent(
                  bookingChangePercent,
                )} compared with ${
                  previousPeriod?.label ??
                  "the previous period"
                }.`
              : trendDirection === "decrease"
                ? `Bookings decreased by ${formatPercent(
                    bookingChangePercent,
                  )} compared with ${
                    previousPeriod?.label ??
                    "the previous period"
                  }.`
                : "The number of bookings was unchanged compared with the previous period."}
          </p>

          <p>
            The average stay was{" "}
            {formatNumber(
              averageLengthOfStay,
            )}{" "}
            nights, with an average booking
            value of{" "}
            {formatNaira(
              averageBookingValue,
            )}
            .
          </p>
        </article>
      </div>

      <DailyRoomNights daily={currentData?.dailyRevenue} />
    </section>
  );
}