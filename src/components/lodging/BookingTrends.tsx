import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarCheck,
  Clock3,
  Minus,
  ReceiptText,
} from "lucide-react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { formatNaira } from "../../lib/format";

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

  const bookingChange =
    currentBookings - previousBookings;

  const bookingChangePercent =
    previousBookings > 0
      ? (bookingChange / previousBookings) *
        100
      : currentBookings > 0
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

            <strong>{previousBookings}</strong>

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
              {formatPercent(
                bookingChangePercent,
              )}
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
            {trendDirection === "increase"
              ? "Booking demand increased."
              : trendDirection === "decrease"
                ? "Booking demand declined."
                : "Booking demand remained stable."}
          </h3>

          <p>
            {trendDirection === "increase"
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

      <div className="booking-trends-chart-placeholder">
        <div>
          <span>Daily booking trend</span>

          <h3>
            Daily booking data is not available
            yet
          </h3>

          <p>
            A daily bookings, check-ins and
            check-outs chart can be added once
            the backend returns aggregated
            booking activity by date.
          </p>
        </div>
      </div>
    </section>
  );
}