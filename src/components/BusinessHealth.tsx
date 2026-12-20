import { useMemo, type CSSProperties } from "react";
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
import {
  calculateComparableChange,
  formatSignedPercent,
} from "../lib/format";
import { getSpaRevenue, hasSpaData } from "../lib/spa";

/* "none" = no comparison available, so no arrow is shown. */
type MetricDirection = "up" | "down" | "none";

type HealthMetric = {
  label: string;
  value: string;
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

function getOccupancy(data: AnalyticsData): number {
  return toNumber(data.occupancyRate);
}

function getBookings(data: AnalyticsData): number {
  return toNumber(data.totalBookings);
}

function getRevPAR(data: AnalyticsData): number {
  return toNumber(data.revPAR);
}

function getDirection(
  value: number
): MetricDirection {
  return value >= 0 ? "up" : "down";
}

export default function BusinessHealth() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  /* Spa is hidden until there is real spa revenue (see lib/spa.ts). */
  const showSpa = hasSpaData(
    currentPeriod?.data,
    previousPeriod?.data
  );

  /* Number of metric tiles: 6 with Spa, 5 without. */
  const tileCount = showSpa ? 6 : 5;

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
        ...(showSpa
          ? [
              {
                label: "Spa",
                current: getSpaRevenue(current),
                previous: getSpaRevenue(previous),
                icon: Sparkles,
              },
            ]
          : []),
        {
          label: "RevPAR",
          current: getRevPAR(current),
          previous: getRevPAR(previous),
          icon: WalletCards,
        },
      ];

      return metricData.map((metric) => {
        const change = calculateComparableChange(
          metric.current,
          metric.previous
        );

        return {
          label: metric.label,
          value: formatSignedPercent(change),
          direction:
            change === null
              ? ("none" as const)
              : getDirection(change),
          icon: metric.icon,
        };
      });
    },
    [currentPeriod, previousPeriod, showSpa]
  );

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
      </div>

      {error && (
        <p className="business-health-error">
          {error}
        </p>
      )}

      {!error && (
        <div
          className="business-health-grid"
          style={
            {
              "--health-columns": tileCount,
            } as CSSProperties
          }
        >
          {isLoading
            ? Array.from({ length: tileCount }).map(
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
                  metric.direction === "down"
                    ? TrendingDown
                    : TrendingUp;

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
                        {metric.direction !==
                          "none" && (
                          <TrendIcon size={15} />
                        )}

                        <strong>
                          {metric.value}
                        </strong>
                      </div>
                    </div>
                  </article>
                );
              })}
        </div>
      )}
    </section>
  );
}