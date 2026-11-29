import { useMemo } from "react";
import {
  ArrowUpRight,
  BadgePercent,
  CalendarDays,
  CircleDollarSign,
  TrendingDown,
  TrendingUp,
  UtensilsCrossed,
  BedDouble,
  type LucideIcon,
} from "lucide-react";

import {
  useAnalytics,
  type AnalyticsData,
} from "../context/AnalyticsContext";

type Opportunity = {
  priority: string;
  title: string;
  description: string;
  impact: string;
  icon: LucideIcon;
};

function toNumber(value: unknown): number {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
}

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function getTotalRevenue(
  data: AnalyticsData
): number {
  return toNumber(
    data.revenueSources?.total ??
      data.totalRevenue ??
      0
  );
}

function getLodgingRevenue(
  data: AnalyticsData
): number {
  return toNumber(
    data.revenueSources?.lodging ??
      data.lodgingRevenue ??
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

function getSpaRevenue(
  data: AnalyticsData
): number {
  return toNumber(
    data.revenueSources?.spa ??
      data.spaRevenue ??
      0
  );
}

function getBookings(
  data: AnalyticsData
): number {
  return toNumber(data.totalBookings);
}

function getOccupancy(
  data: AnalyticsData
): number {
  return toNumber(data.occupancyRate);
}

export default function Opportunities() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const opportunities = useMemo<
    Opportunity[]
  >(() => {
    if (!currentPeriod || !previousPeriod) {
      return [];
    }

    const current = currentPeriod.data;
    const previous = previousPeriod.data;

    const revenue =
      getTotalRevenue(current);

    const lodging =
      getLodgingRevenue(current);

    const kitchen =
      getKitchenRevenue(current);

    const spa =
      getSpaRevenue(current);

    const occupancy =
      getOccupancy(current);

    const bookings =
      getBookings(current);

    const previousBookings =
      getBookings(previous);

    const list: Opportunity[] = [];

    if (occupancy < 65) {
      list.push({
        priority: "High Priority",
        title: "Increase weekday occupancy",
        description:
          "Occupancy is below the ideal range. Launch weekday promotions and corporate offers.",
        impact: `Potential uplift: ${formatNaira(
          revenue * 0.12
        )}`,
        icon: CalendarDays,
      });
    }

    if (occupancy > 90) {
      list.push({
        priority: "Revenue Opportunity",
        title: "Increase room pricing",
        description:
          "Demand is very strong. Consider increasing premium room rates.",
        impact: "Higher ADR",
        icon: TrendingUp,
      });
    }

    if (
      revenue > 0 &&
      kitchen / revenue < 0.15
    ) {
      list.push({
        priority: "Recommended",
        title: "Promote room & dining packages",
        description:
          "Kitchen revenue is contributing a small share of total revenue.",
        impact: `Potential uplift: ${formatNaira(
          revenue * 0.08
        )}`,
        icon: UtensilsCrossed,
      });
    }

    if (spa === 0) {
      list.push({
        priority: "Growth Opportunity",
        title: "Promote spa services",
        description:
          "No spa revenue has been recorded this month.",
        impact: "Increase guest spend",
        icon: BadgePercent,
      });
    }

    if (
      previousBookings > 0 &&
      bookings < previousBookings
    ) {
      list.push({
        priority: "Attention",
        title: "Recover booking pace",
        description:
          "Bookings have declined compared with last month.",
        impact: "Protect future revenue",
        icon: TrendingDown,
      });
    }

    if (
      revenue > 0 &&
      lodging / revenue > 0.8
    ) {
      list.push({
        priority: "Growth Opportunity",
        title: "Diversify guest spending",
        description:
          "The hotel relies heavily on room revenue. Increase restaurant, spa and bar promotions.",
        impact: "Higher total revenue",
        icon: BedDouble,
      });
    }

    return list.slice(0, 3);
  }, [currentPeriod, previousPeriod]);

  return (
    <section className="opportunities-card">
      <div className="opportunities-header">
        <div>
          <span className="module-label">
            Recommended Actions
          </span>

          <h3>Opportunities</h3>

          {currentPeriod &&
            previousPeriod && (
              <small>
                Based on{" "}
                {currentPeriod.label} performance
              </small>
            )}
        </div>

        <span className="opportunities-count">
          {isLoading
            ? "Loading..."
            : `${opportunities.length} actions`}
        </span>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!error && (
        <div className="opportunities-list">
          {isLoading
            ? Array.from({ length: 3 }).map(
                (_, index) => (
                  <article
                    className="opportunity-item"
                    key={index}
                  >
                    <div className="opportunity-content">
                      <span>Loading</span>

                      <strong>
                        Generating recommendation...
                      </strong>

                      <p>
                        Analysing live hotel
                        performance data.
                      </p>
                    </div>
                  </article>
                )
              )
            : opportunities.length > 0
              ? opportunities.map(
                  (opportunity) => {
                    const Icon =
                      opportunity.icon;

                    return (
                      <article
                        className="opportunity-item"
                        key={`${opportunity.priority}-${opportunity.title}`}
                      >
                        <div className="opportunity-icon">
                          <Icon size={18} />
                        </div>

                        <div className="opportunity-content">
                          <span>
                            {
                              opportunity.priority
                            }
                          </span>

                          <strong>
                            {
                              opportunity.title
                            }
                          </strong>

                          <p>
                            {
                              opportunity.description
                            }
                          </p>

                          <div className="opportunity-impact">
                            {
                              opportunity.impact
                            }

                            <ArrowUpRight
                              size={14}
                            />
                          </div>
                        </div>
                      </article>
                    );
                  }
                )
              : (
                <article className="opportunity-item">
                  <div className="opportunity-icon">
                    <CircleDollarSign
                      size={18}
                    />
                  </div>

                  <div className="opportunity-content">
                    <span>
                      Stable Performance
                    </span>

                    <strong>
                      No urgent action required
                    </strong>

                    <p>
                      Current hotel performance
                      does not trigger any
                      high-priority
                      recommendations. Continue
                      monitoring occupancy,
                      revenue, and departmental
                      sales.
                    </p>

                    <div className="opportunity-impact">
                      Maintain current strategy
                      <ArrowUpRight size={14} />
                    </div>
                  </div>
                </article>
              )}
        </div>
      )}
    </section>
  );
}