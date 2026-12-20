import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  CircleDollarSign,
  Lightbulb,
  TrendingUp,
  Utensils,
} from "lucide-react";
import { useAnalytics } from "../context/AnalyticsContext";
import {
  calculateComparableChange,
  formatNaira,
  formatSignedPercent,
} from "../lib/format";
import { getSpaRevenue, hasSpaData } from "../lib/spa";

type RevenueSources = {
  lodging?: number;
  kitchen?: number;
  bar?: number;
  spa?: number;
  total?: number;
};

type AnalyticsData = {
  totalRevenue?: number;
  totalBookings?: number;
  occupancyRate?: number;
  averageDailyRate?: number;
  revPAR?: number;

  lodgingRevenue?: number;
  kitchenRevenue?: number;
  barRevenue?: number;
  spaRevenue?: number;

  revenueSources?: RevenueSources;
};

function toNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function getTotalRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.total ??
      data.totalRevenue ??
      0
  );
}

function getKitchenRevenue(
  data: AnalyticsData
): number {
  return toNumber(
    data.revenueSources?.kitchen ??
      data.kitchenRevenue ??
      0
  );
}

function getBookings(data: AnalyticsData): number {
  return toNumber(data.totalBookings);
}

function getOccupancy(data: AnalyticsData): number {
  return toNumber(data.occupancyRate);
}

function getADR(data: AnalyticsData): number {
  return toNumber(data.averageDailyRate);
}

function getRevPAR(data: AnalyticsData): number {
  return toNumber(data.revPAR);
}

export default function ExecutiveSummary() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const summary = useMemo(() => {
    if (!currentPeriod || !previousPeriod) {
      return null;
    }

    const current = currentPeriod.data;
    const previous = previousPeriod.data;

    const revenue = getTotalRevenue(current);
    const previousRevenue =
      getTotalRevenue(previous);

    const bookings = getBookings(current);
    const previousBookings =
      getBookings(previous);

    const occupancy = getOccupancy(current);
    const adr = getADR(current);
    const revPAR = getRevPAR(current);

    const kitchenRevenue =
      getKitchenRevenue(current);

    const spaRevenue = getSpaRevenue(current);

    const showSpa = hasSpaData(current, previous);

    const revenueChange = calculateComparableChange(
      revenue,
      previousRevenue
    );

    const bookingChange = calculateComparableChange(
      bookings,
      previousBookings
    );

    const kitchenShare =
      revenue > 0
        ? (kitchenRevenue / revenue) * 100
        : 0;

    const highlights: string[] = [];

    if (revenueChange === null) {
      highlights.push(
        `No revenue comparison is available because ${previousPeriod.label} has no recorded revenue.`
      );
    } else if (revenueChange > 0) {
      highlights.push(
        `Revenue increased ${formatSignedPercent(
          revenueChange
        )} compared with ${previousPeriod.label}.`
      );
    } else if (revenueChange < 0) {
      highlights.push(
        `Revenue declined ${formatSignedPercent(
          revenueChange
        )} compared with ${previousPeriod.label}.`
      );
    } else {
      highlights.push(
        `Revenue remained unchanged compared with ${previousPeriod.label}.`
      );
    }

    if (occupancy >= 80) {
      highlights.push(
        `Occupancy is performing strongly at ${occupancy.toFixed(
          1
        )}%.`
      );
    } else if (occupancy >= 60) {
      highlights.push(
        `Occupancy is stable at ${occupancy.toFixed(
          1
        )}%.`
      );
    } else {
      highlights.push(
        `Occupancy is currently low at ${occupancy.toFixed(
          1
        )}%.`
      );
    }

    if (kitchenRevenue > 0) {
      highlights.push(
        `Kitchen generated ${formatNaira(
          kitchenRevenue
        )}, representing ${kitchenShare.toFixed(
          1
        )}% of total revenue.`
      );
    }

    if (bookingChange !== null && bookingChange > 0) {
      highlights.push(
        `Bookings increased ${formatSignedPercent(
          bookingChange
        )} vs same days last month.`
      );
    } else if (bookingChange !== null && bookingChange < 0) {
      highlights.push(
        `Bookings declined ${formatSignedPercent(
          bookingChange
        )} vs same days last month.`
      );
    }

    const recommendations: string[] = [];

    if (occupancy >= 80) {
      recommendations.push(
        "Review weekend room pricing and consider a small rate increase during high-demand periods."
      );
    } else if (occupancy < 60) {
      recommendations.push(
        "Promote weekday and weekend room packages to improve occupancy."
      );
    }

    if (revenueChange !== null && revenueChange < 0) {
      recommendations.push(
        "Review the departments responsible for the revenue decline and launch targeted promotions."
      );
    }

    if (kitchenShare >= 20) {
      recommendations.push(
        "Continue promoting restaurant offers because kitchen sales are making a strong contribution."
      );
    } else {
      recommendations.push(
        "Consider adding breakfast or dinner packages to room bookings."
      );
    }

    if (showSpa) {
      if (spaRevenue === 0) {
        recommendations.push(
          "Begin recording spa revenue so its contribution can be measured accurately."
        );
      } else if (
        revenue > 0 &&
        spaRevenue / revenue < 0.05
      ) {
        recommendations.push(
          "Promote spa packages to checked-in guests to increase non-room revenue."
        );
      }
    }

    return {
      revenue,
      bookings,
      occupancy,
      adr,
      revPAR,
      revenueChange,
      bookingChange,
      highlights: highlights.slice(0, 4),
      recommendations: recommendations.slice(0, 3),
    };
  }, [currentPeriod, previousPeriod]);

  if (isLoading) {
    return (
      <section className="executive-summary-card">
        <div className="executive-summary-loading">
          Loading executive summary...
        </div>
      </section>
    );
  }

  if (error || !summary) {
    return (
      <section className="executive-summary-card">
        <div className="executive-summary-error">
          {error ||
            "Executive summary unavailable."}
        </div>
      </section>
    );
  }

  const RevenueTrendIcon =
    summary.revenueChange !== null &&
    summary.revenueChange < 0
      ? ArrowDownRight
      : ArrowUpRight;

  return (
    <section className="executive-summary-card">
      <div className="executive-summary-header">
        <div>
          <span className="module-label">
            Management Overview
          </span>

          <h2>Executive Summary</h2>

          <p>
            {currentPeriod?.label} compared with{" "}
            {previousPeriod?.label}
          </p>
        </div>

      </div>

      <div className="executive-summary-stats">
        <article className="executive-stat">
          <div className="executive-stat-icon">
            <CircleDollarSign size={19} />
          </div>

          <div>
            <span>Total Revenue</span>

            <strong>
              {formatNaira(summary.revenue)}
            </strong>

            <small>
              {summary.revenueChange === null ? (
                formatSignedPercent(null)
              ) : (
                <>
                  <RevenueTrendIcon size={14} />

                  {formatSignedPercent(
                    summary.revenueChange
                  )}{" "}
                  vs same days last month
                </>
              )}
            </small>
          </div>
        </article>

        <article className="executive-stat">
          <div className="executive-stat-icon">
            <BedDouble size={19} />
          </div>

          <div>
            <span>Occupancy</span>

            <strong>
              {summary.occupancy.toFixed(1)}%
            </strong>

            <small>
              Current reporting period
            </small>
          </div>
        </article>

        <article className="executive-stat">
          <div className="executive-stat-icon">
            <CalendarCheck size={19} />
          </div>

          <div>
            <span>Bookings</span>

            <strong>
              {summary.bookings.toLocaleString()}
            </strong>

            <small>
              {summary.bookingChange === null
                ? formatSignedPercent(null)
                : `${formatSignedPercent(
                    summary.bookingChange
                  )} vs same days last month`}
            </small>
          </div>
        </article>

        <article className="executive-stat">
          <div className="executive-stat-icon">
            <TrendingUp size={19} />
          </div>

          <div>
            <span>ADR / RevPAR</span>

            <strong>
              {formatNaira(summary.adr)}
            </strong>

            <small>
              RevPAR:{" "}
              {formatNaira(summary.revPAR)}
            </small>
          </div>
        </article>
      </div>

      <div className="executive-summary-content">
        <div className="executive-summary-section">
          <div className="executive-section-title">
            <TrendingUp size={18} />
            <h3>Key Highlights</h3>
          </div>

          <div className="executive-summary-list">
            {summary.highlights.map(
              (highlight, index) => (
                <div
                  className="executive-summary-item"
                  key={`${highlight}-${index}`}
                >
                  <span className="executive-summary-dot" />
                  <p>{highlight}</p>
                </div>
              )
            )}
          </div>
        </div>

        <div className="executive-summary-section">
          <div className="executive-section-title">
            <Lightbulb size={18} />
            <h3>
              Management Recommendations
            </h3>
          </div>

          <div className="executive-summary-list">
            {summary.recommendations.map(
              (recommendation, index) => (
                <div
                  className="executive-summary-item"
                  key={`${recommendation}-${index}`}
                >
                  <span className="executive-summary-number">
                    {index + 1}
                  </span>

                  <p>{recommendation}</p>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <div className="executive-summary-footer">
        <Utensils size={16} />

        <span>
          Summary generated automatically from live
          hotel analytics.
        </span>
      </div>
    </section>
  );
}