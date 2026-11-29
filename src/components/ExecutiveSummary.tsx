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

type SummaryStatus =
  | "Excellent"
  | "Strong"
  | "Stable"
  | "Needs Attention";

function toNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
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

function getSpaRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.spa ??
      data.spaRevenue ??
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

function calculateChange(
  currentValue: number,
  previousValue: number
): number {
  if (previousValue === 0) {
    return currentValue > 0 ? 100 : 0;
  }

  return (
    ((currentValue - previousValue) /
      previousValue) *
    100
  );
}

function formatPercentage(value: number): string {
  const absoluteValue = Math.abs(value).toFixed(1);

  if (value > 0) {
    return `+${absoluteValue}%`;
  }

  if (value < 0) {
    return `-${absoluteValue}%`;
  }

  return "0.0%";
}

function getOverallStatus(
  revenueChange: number,
  occupancy: number,
  bookingChange: number
): SummaryStatus {
  let score = 0;

  if (revenueChange >= 10) {
    score += 3;
  } else if (revenueChange >= 3) {
    score += 2;
  } else if (revenueChange >= 0) {
    score += 1;
  } else {
    score -= 1;
  }

  if (occupancy >= 80) {
    score += 3;
  } else if (occupancy >= 65) {
    score += 2;
  } else if (occupancy >= 50) {
    score += 1;
  } else {
    score -= 1;
  }

  if (bookingChange >= 5) {
    score += 2;
  } else if (bookingChange >= 0) {
    score += 1;
  } else {
    score -= 1;
  }

  if (score >= 7) {
    return "Excellent";
  }

  if (score >= 4) {
    return "Strong";
  }

  if (score >= 1) {
    return "Stable";
  }

  return "Needs Attention";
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

    const revenueChange = calculateChange(
      revenue,
      previousRevenue
    );

    const bookingChange = calculateChange(
      bookings,
      previousBookings
    );

    const kitchenShare =
      revenue > 0
        ? (kitchenRevenue / revenue) * 100
        : 0;

    const status = getOverallStatus(
      revenueChange,
      occupancy,
      bookingChange
    );

    const highlights: string[] = [];

    if (revenueChange > 0) {
      highlights.push(
        `Revenue increased ${formatPercentage(
          revenueChange
        )} compared with ${previousPeriod.label}.`
      );
    } else if (revenueChange < 0) {
      highlights.push(
        `Revenue declined ${formatPercentage(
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

    if (bookingChange > 0) {
      highlights.push(
        `Bookings increased ${formatPercentage(
          bookingChange
        )} month over month.`
      );
    } else if (bookingChange < 0) {
      highlights.push(
        `Bookings declined ${formatPercentage(
          bookingChange
        )} month over month.`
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

    if (revenueChange < 0) {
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

    return {
      revenue,
      bookings,
      occupancy,
      adr,
      revPAR,
      revenueChange,
      bookingChange,
      status,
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
    summary.revenueChange >= 0
      ? ArrowUpRight
      : ArrowDownRight;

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

        <div className="executive-summary-status">
          <span>Overall Performance</span>
          <strong>{summary.status}</strong>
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
              <RevenueTrendIcon size={14} />

              {formatPercentage(
                summary.revenueChange
              )}{" "}
              vs previous month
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
              {formatPercentage(
                summary.bookingChange
              )}{" "}
              vs previous month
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