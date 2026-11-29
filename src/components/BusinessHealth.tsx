import { useMemo } from "react";
import {
  BedDouble,
  CalendarCheck,
  CircleDollarSign,
  CookingPot,
  Sparkles,
  TrendingDown,
  TrendingUp,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import {
  useAnalytics,
  type AnalyticsData,
} from "../context/AnalyticsContext";

type MetricDirection = "up" | "down";

type HealthMetric = {
  label: string;
  value: string;
  status: string;
  direction: MetricDirection;
  icon: LucideIcon;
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

function getSpaRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.spa ??
      data.spaRevenue ??
      0
  );
}

function getOccupancy(data: AnalyticsData): number {
  return toNumber(data.occupancyRate);
}

function getBookings(data: AnalyticsData): number {
  return toNumber(data.totalBookings);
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
  const rounded = Math.abs(value).toFixed(1);

  if (value > 0) {
    return `+${rounded}%`;
  }

  if (value < 0) {
    return `-${rounded}%`;
  }

  return "0.0%";
}

function getDirection(
  value: number
): MetricDirection {
  return value >= 0 ? "up" : "down";
}

function getStatus(
  change: number,
  currentValue: number
): string {
  if (currentValue === 0) {
    return "No data";
  }

  if (change >= 10) {
    return "Excellent";
  }

  if (change >= 3) {
    return "Strong";
  }

  if (change > -3) {
    return "Stable";
  }

  if (change > -10) {
    return "Needs attention";
  }

  return "Declining";
}

export default function BusinessHealth() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const healthMetrics = useMemo<HealthMetric[]>(
    () => {
      if (!currentPeriod || !previousPeriod) {
        return [];
      }

      const current = currentPeriod.data;
      const previous = previousPeriod.data;

      const metricData = [
        {
          label: "Revenue",
          current: getTotalRevenue(current),
          previous: getTotalRevenue(previous),
          icon: CircleDollarSign,
        },
        {
          label: "Occupancy",
          current: getOccupancy(current),
          previous: getOccupancy(previous),
          icon: BedDouble,
        },
        {
          label: "Bookings",
          current: getBookings(current),
          previous: getBookings(previous),
          icon: CalendarCheck,
        },
        {
          label: "Kitchen",
          current: getKitchenRevenue(current),
          previous: getKitchenRevenue(previous),
          icon: CookingPot,
        },
        {
          label: "Spa",
          current: getSpaRevenue(current),
          previous: getSpaRevenue(previous),
          icon: Sparkles,
        },
        {
          label: "RevPAR",
          current: getRevPAR(current),
          previous: getRevPAR(previous),
          icon: WalletCards,
        },
      ];

      return metricData.map((metric) => {
        const change = calculateChange(
          metric.current,
          metric.previous
        );

        return {
          label: metric.label,
          value: formatPercentage(change),
          status: getStatus(
            change,
            metric.current
          ),
          direction: getDirection(change),
          icon: metric.icon,
        };
      });
    },
    [currentPeriod, previousPeriod]
  );

  const overallStatus = useMemo(() => {
    if (healthMetrics.length === 0) {
      return "Unavailable";
    }

    const activeMetrics = healthMetrics.filter(
      (metric) => metric.status !== "No data"
    );

    if (activeMetrics.length === 0) {
      return "No data";
    }

    const positiveMetrics = activeMetrics.filter(
      (metric) => metric.direction === "up"
    ).length;

    const positivePercentage =
      positiveMetrics / activeMetrics.length;

    if (positivePercentage >= 0.8) {
      return "Excellent";
    }

    if (positivePercentage >= 0.6) {
      return "Strong";
    }

    if (positivePercentage >= 0.4) {
      return "Stable";
    }

    return "Needs attention";
  }, [healthMetrics]);

  return (
    <section className="business-health-card">
      <div className="business-health-header">
        <div>
          <span className="module-label">
            Performance Comparison
          </span>

          <h3>Business Health</h3>

          {currentPeriod && previousPeriod && (
            <small className="business-health-period">
              {currentPeriod.label} vs{" "}
              {previousPeriod.label}
            </small>
          )}
        </div>

        <div className="business-health-summary">
          <span>Overall Trend</span>

          <strong>
            {isLoading
              ? "Loading..."
              : error
                ? "Unavailable"
                : overallStatus}
          </strong>
        </div>
      </div>

      {error && (
        <p className="business-health-error">
          {error}
        </p>
      )}

      {!error && (
        <div className="business-health-grid">
          {isLoading
            ? Array.from({ length: 6 }).map(
                (_, index) => (
                  <article
                    className="health-metric"
                    key={index}
                  >
                    <div className="health-metric-content">
                      <span>Loading...</span>

                      <div className="health-metric-value">
                        <strong>—</strong>
                      </div>

                      <small>Calculating</small>
                    </div>
                  </article>
                )
              )
            : healthMetrics.map((metric) => {
                const Icon = metric.icon;

                const TrendIcon =
                  metric.direction === "up"
                    ? TrendingUp
                    : TrendingDown;

                return (
                  <article
                    className="health-metric"
                    key={metric.label}
                  >
                    <div className="health-metric-icon">
                      <Icon size={18} />
                    </div>

                    <div className="health-metric-content">
                      <span>{metric.label}</span>

                      <div className="health-metric-value">
                        <TrendIcon size={15} />

                        <strong>
                          {metric.value}
                        </strong>
                      </div>

                      <small>
                        {metric.status}
                      </small>
                    </div>
                  </article>
                );
              })}
        </div>
      )}
    </section>
  );
}