import { useMemo } from "react";
import {
  AlertTriangle,
  BedDouble,
  CircleDollarSign,
  CookingPot,
  Lightbulb,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import {
  useAnalytics,
  type AnalyticsData,
} from "../context/AnalyticsContext";
import {
  calculateComparableChange,
  formatNaira,
} from "../lib/format";
import { getSpaRevenue, hasSpaData } from "../lib/spa";

type BusinessInsight = {
  type: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

function toNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number) ? number : 0;
}

function formatPercentage(value: number): string {
  return `${Math.abs(value).toFixed(1)}%`;
}

function getTotalRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.total ??
      data.totalRevenue ??
      0
  );
}

function getLodgingRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.lodging ??
      data.lodgingRevenue ??
      0
  );
}

function getKitchenRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.kitchen ??
      data.kitchenRevenue ??
      0
  );
}

function getBarRevenue(data: AnalyticsData): number {
  return toNumber(
    data.revenueSources?.bar ??
      data.barRevenue ??
      0
  );
}

function getBookings(data: AnalyticsData): number {
  return toNumber(data.totalBookings);
}

export default function BusinessInsights() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const insights = useMemo<BusinessInsight[]>(() => {
    if (!currentPeriod || !previousPeriod) {
      return [];
    }

    const current = currentPeriod.data;
    const previous = previousPeriod.data;

    const totalRevenue = getTotalRevenue(current);
    const previousRevenue =
      getTotalRevenue(previous);

    const lodgingRevenue =
      getLodgingRevenue(current);

    const kitchenRevenue =
      getKitchenRevenue(current);

    const previousKitchenRevenue =
      getKitchenRevenue(previous);

    const barRevenue = getBarRevenue(current);
    const spaRevenue = getSpaRevenue(current);

    const showSpa = hasSpaData(current, previous);

    const occupancy = toNumber(
      current.occupancyRate
    );

    const bookings = getBookings(current);
    const previousBookings =
      getBookings(previous);

    const revenueChange = calculateComparableChange(
      totalRevenue,
      previousRevenue
    );

    const kitchenChange = calculateComparableChange(
      kitchenRevenue,
      previousKitchenRevenue
    );

    const bookingChange = calculateComparableChange(
      bookings,
      previousBookings
    );

    const lodgingShare =
      totalRevenue > 0
        ? (lodgingRevenue / totalRevenue) * 100
        : 0;

    const kitchenShare =
      totalRevenue > 0
        ? (kitchenRevenue / totalRevenue) * 100
        : 0;

    const nonRoomRevenue =
      kitchenRevenue + barRevenue + spaRevenue;

    const nonRoomShare =
      totalRevenue > 0
        ? (nonRoomRevenue / totalRevenue) * 100
        : 0;

    const generatedInsights: BusinessInsight[] = [];

    if (revenueChange === null) {
      generatedInsights.push({
        type: "Performance",
        title: "No revenue comparison available",
        description: `${currentPeriod.label} revenue is ${formatNaira(
          totalRevenue
        )}. ${
          previousPeriod.label
        } has no recorded revenue, so there is nothing to compare with.`,
        icon: CircleDollarSign,
      });
    } else if (revenueChange >= 5) {
      generatedInsights.push({
        type: "Growth",
        title: "Revenue is up vs same days last month",
        description: `${currentPeriod.label} revenue increased by ${formatPercentage(
          revenueChange
        )} compared with ${
          previousPeriod.label
        }, reaching ${formatNaira(totalRevenue)}.`,
        icon: TrendingUp,
      });
    } else if (revenueChange < 0) {
      generatedInsights.push({
        type: "Attention",
        title: "Revenue is down vs same days last month",
        description: `${currentPeriod.label} revenue decreased by ${formatPercentage(
          revenueChange
        )} compared with ${
          previousPeriod.label
        }. Management should review room demand and departmental sales.`,
        icon: TrendingDown,
      });
    } else {
      generatedInsights.push({
        type: "Performance",
        title: "Revenue remains relatively stable",
        description: `${currentPeriod.label} revenue is close to the same days last month, with total revenue of ${formatNaira(
          totalRevenue
        )}.`,
        icon: CircleDollarSign,
      });
    }

    if (occupancy >= 80) {
      generatedInsights.push({
        type: "Performance",
        title: "Occupancy is performing strongly",
        description: `Occupancy is currently ${occupancy.toFixed(
          1
        )}%. High-demand dates may support a small increase in room pricing.`,
        icon: BedDouble,
      });
    } else if (occupancy >= 60) {
      generatedInsights.push({
        type: "Opportunity",
        title: "Occupancy has room for improvement",
        description: `Occupancy is currently ${occupancy.toFixed(
          1
        )}%. Targeted weekday offers could help fill additional room nights.`,
        icon: Lightbulb,
      });
    } else {
      generatedInsights.push({
        type: "Attention",
        title: "Occupancy needs management attention",
        description: `Occupancy is currently ${occupancy.toFixed(
          1
        )}%. Consider promotional packages and stronger local marketing.`,
        icon: AlertTriangle,
      });
    }

    if (kitchenRevenue === 0) {
      generatedInsights.push({
        type: "Attention",
        title: "Kitchen revenue has not been recorded",
        description:
          "No kitchen revenue appears in this reporting period. Uploading restaurant reports will improve the accuracy of departmental analysis.",
        icon: AlertTriangle,
      });
    } else if (kitchenChange === null) {
      generatedInsights.push({
        type: "Performance",
        title: "Kitchen revenue recorded",
        description: `Kitchen generated ${formatNaira(
          kitchenRevenue
        )}, representing ${kitchenShare.toFixed(
          1
        )}% of total revenue. ${
          previousPeriod.label
        } has no kitchen revenue to compare with.`,
        icon: CookingPot,
      });
    } else if (kitchenChange >= 5) {
      generatedInsights.push({
        type: "Growth",
        title: "Kitchen revenue is gaining momentum",
        description: `Kitchen revenue increased by ${formatPercentage(
          kitchenChange
        )} and contributed ${kitchenShare.toFixed(
          1
        )}% of total business revenue.`,
        icon: CookingPot,
      });
    } else if (kitchenChange < 0) {
      generatedInsights.push({
        type: "Attention",
        title: "Kitchen sales declined",
        description: `Kitchen revenue decreased by ${formatPercentage(
          kitchenChange
        )}. Review menu promotions, guest dining offers, and report completeness.`,
        icon: CookingPot,
      });
    } else {
      generatedInsights.push({
        type: "Performance",
        title: "Kitchen revenue remains stable",
        description: `Kitchen generated ${formatNaira(
          kitchenRevenue
        )}, representing ${kitchenShare.toFixed(
          1
        )}% of total revenue.`,
        icon: CookingPot,
      });
    }

    if (lodgingShare >= 65) {
      generatedInsights.push({
        type: "Performance",
        title: "Lodging remains the main revenue driver",
        description: `Accommodation contributed ${lodgingShare.toFixed(
          1
        )}% of total revenue. Room sales remain the most important part of the business.`,
        icon: BedDouble,
      });
    } else if (nonRoomShare >= 40) {
      generatedInsights.push({
        type: "Growth",
        title: "Non-room revenue is becoming significant",
        description: `${
          showSpa ? "Kitchen, bar, and spa" : "Kitchen and bar"
        } contributed ${nonRoomShare.toFixed(
          1
        )}% of total revenue, showing strong guest spending beyond accommodation.`,
        icon: TrendingUp,
      });
    } else {
      generatedInsights.push({
        type: "Opportunity",
        title: "Increase guest spending outside lodging",
        description: showSpa
          ? "Room and dining packages, spa promotions, and bar offers could increase average revenue per guest."
          : "Room and dining packages and bar offers could increase average revenue per guest.",
        icon: Lightbulb,
      });
    }

    if (bookingChange !== null && bookingChange < -5) {
      generatedInsights.push({
        type: "Attention",
        title: "Booking volume has slowed",
        description: `Bookings declined by ${formatPercentage(
          bookingChange
        )} vs same days last month. Review upcoming demand and promotional activity.`,
        icon: AlertTriangle,
      });
    }

    return generatedInsights.slice(0, 4);
  }, [currentPeriod, previousPeriod]);

  return (
    <section className="business-insights-card">
      <div className="business-insights-header">
        <div>
          <span className="module-label">
            Decision Support
          </span>

          <h3>Business Insights</h3>

          {currentPeriod && previousPeriod && (
            <small>
              {currentPeriod.label} vs{" "}
              {previousPeriod.label}
            </small>
          )}
        </div>

        <span className="insights-count">
          {isLoading
            ? "Loading..."
            : `${insights.length} insights`}
        </span>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!error && (
        <div className="insights-list">
          {isLoading
            ? Array.from({ length: 4 }).map(
                (_, index) => (
                  <article
                    className="insight-item"
                    key={index}
                  >
                    <div className="insight-content">
                      <span>Loading</span>
                      <strong>
                        Generating insight...
                      </strong>
                      <p>
                        Analysing live hotel performance
                        data.
                      </p>
                    </div>
                  </article>
                )
              )
            : insights.map((insight) => {
                const Icon = insight.icon;

                return (
                  <article
                    className="insight-item"
                    key={`${insight.type}-${insight.title}`}
                  >
                    <div className="insight-icon">
                      <Icon size={18} />
                    </div>

                    <div className="insight-content">
                      <span>{insight.type}</span>
                      <strong>{insight.title}</strong>
                      <p>{insight.description}</p>
                    </div>
                  </article>
                );
              })}
        </div>
      )}
    </section>
  );
}