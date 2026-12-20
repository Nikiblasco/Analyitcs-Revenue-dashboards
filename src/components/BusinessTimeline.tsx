import { useMemo } from "react";
import {
  useAnalytics,
  type AnalyticsData,
} from "../context/AnalyticsContext";
import {
  BedDouble,
  CalendarDays,
  CircleDollarSign,
  CookingPot,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import {
  calculateComparableChange,
  formatNaira,
} from "../lib/format";
import { getSpaRevenue } from "../lib/spa";

type TimelineItem = {
  date: string;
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

export default function BusinessTimeline() {
  const {
  currentPeriod,
  previousPeriod,
  olderPeriod,
  isLoading,
  error,
} = useAnalytics();

  const timelineItems = useMemo<TimelineItem[]>(() => {
    if (!currentPeriod || !previousPeriod) {
      return [];
    }

    const current = currentPeriod.data;
    const previous = previousPeriod.data;

    const currentRevenue = getTotalRevenue(current);
    const previousRevenue =
      getTotalRevenue(previous);

    const currentBookings = toNumber(
      current.totalBookings
    );

    const previousBookings = toNumber(
      previous.totalBookings
    );

    const occupancy = toNumber(
      current.occupancyRate
    );

    const previousOccupancy = toNumber(
      previous.occupancyRate
    );

    const adr = toNumber(
      current.averageDailyRate
    );

    const revPAR = toNumber(current.revPAR);

    const lodgingRevenue =
      getLodgingRevenue(current);

    const kitchenRevenue =
      getKitchenRevenue(current);

    const previousKitchenRevenue =
      getKitchenRevenue(previous);

    const spaRevenue = getSpaRevenue(current);

    const revenueChange = calculateComparableChange(
      currentRevenue,
      previousRevenue
    );

    const bookingChange = calculateComparableChange(
      currentBookings,
      previousBookings
    );

    const occupancyChange =
      occupancy - previousOccupancy;

    const lodgingShare =
      currentRevenue > 0
        ? (lodgingRevenue / currentRevenue) * 100
        : 0;

    const kitchenShare =
      currentRevenue > 0
        ? (kitchenRevenue / currentRevenue) * 100
        : 0;

    const items: TimelineItem[] = [];

    if (revenueChange === null) {
      items.push({
        date: currentPeriod.label,
        title: "No revenue comparison available",
        description: `Total revenue reached ${formatNaira(
          currentRevenue
        )}. ${
          previousPeriod.label
        } has no recorded revenue, so there is nothing to compare with.`,
        icon: CircleDollarSign,
      });
    } else if (revenueChange >= 5) {
      items.push({
        date: currentPeriod.label,
        title: "Revenue is up vs same days last month",
        description: `Total revenue increased by ${formatPercentage(
          revenueChange
        )} compared with ${
          previousPeriod.label
        }, reaching ${formatNaira(currentRevenue)}.`,
        icon: TrendingUp,
      });
    } else if (revenueChange < 0) {
      items.push({
        date: currentPeriod.label,
        title: "Revenue is down vs same days last month",
        description: `Total revenue declined by ${formatPercentage(
          revenueChange
        )} compared with ${
          previousPeriod.label
        }. Current revenue is ${formatNaira(
          currentRevenue
        )}.`,
        icon: TrendingDown,
      });
    } else {
      items.push({
        date: currentPeriod.label,
        title: "Revenue remained stable",
        description: `Total revenue reached ${formatNaira(
          currentRevenue
        )}, staying close to ${
          previousPeriod.label
        } performance.`,
        icon: CircleDollarSign,
      });
    }

    if (occupancy >= 90) {
      items.push({
        date: currentPeriod.label,
        title: "Exceptional occupancy performance",
        description: `Occupancy reached ${occupancy.toFixed(
          1
        )}%, indicating very strong room demand.`,
        icon: Trophy,
      });
    } else if (occupancy >= 75) {
      items.push({
        date: currentPeriod.label,
        title: "Strong lodging performance",
        description: `Occupancy reached ${occupancy.toFixed(
          1
        )}%. Lodging contributed ${lodgingShare.toFixed(
          1
        )}% of total revenue.`,
        icon: BedDouble,
      });
    } else {
      items.push({
        date: currentPeriod.label,
        title: "Room demand has room to improve",
        description: `Occupancy is currently ${occupancy.toFixed(
          1
        )}%. Targeted offers may help increase filled room nights.`,
        icon: CalendarDays,
      });
    }

    if (
      kitchenRevenue > 0 &&
      kitchenRevenue <= previousKitchenRevenue
    ) {
      items.push({
        date: currentPeriod.label,
        title: "Kitchen sales recorded",
        description: `Kitchen sales generated ${formatNaira(
          kitchenRevenue
        )}, representing ${kitchenShare.toFixed(
          1
        )}% of total revenue.`,
        icon: CookingPot,
      });
    } else if (kitchenRevenue > 0) {
      items.push({
        date: currentPeriod.label,
        title: "Kitchen revenue contributed to growth",
        description: `Kitchen sales generated ${formatNaira(
          kitchenRevenue
        )}, representing ${kitchenShare.toFixed(
          1
        )}% of total revenue.`,
        icon: CookingPot,
      });
    } else {
      items.push({
        date: currentPeriod.label,
        title: "Kitchen reporting is still incomplete",
        description:
          "No kitchen revenue has been recorded for this reporting period.",
        icon: CookingPot,
      });
    }

    if (bookingChange !== null && bookingChange >= 10) {
      items.push({
        date: currentPeriod.label,
        title: "Booking activity accelerated",
        description: `Bookings increased by ${formatPercentage(
          bookingChange
        )} compared with ${
          previousPeriod.label
        }, reaching ${currentBookings.toLocaleString(
          "en-US"
        )} bookings.`,
        icon: Trophy,
      });
    } else if (bookingChange !== null && bookingChange < 0) {
      items.push({
        date: currentPeriod.label,
        title: "Booking pace slowed",
        description: `Bookings declined by ${formatPercentage(
          bookingChange
        )} compared with ${
          previousPeriod.label
        }.`,
        icon: TrendingDown,
      });
    }

    if (
      occupancyChange >= 5 &&
      currentBookings > 0
    ) {
      items.push({
        date: currentPeriod.label,
        title: "Occupancy gained momentum",
        description: `Occupancy improved by ${occupancyChange.toFixed(
          1
        )} percentage points compared with ${
          previousPeriod.label
        }.`,
        icon: TrendingUp,
      });
    }

    if (revPAR > 0) {
      items.push({
        date: currentPeriod.label,
        title: "RevPAR performance recorded",
        description: `RevPAR reached ${formatNaira(
          revPAR
        )}, with an average daily rate of ${formatNaira(
          adr
        )}.`,
        icon: CircleDollarSign,
      });
    }

    if (spaRevenue > 0) {
      items.push({
        date: currentPeriod.label,
        title: "Spa revenue added guest value",
        description: `Spa services generated ${formatNaira(
          spaRevenue
        )} during the reporting period.`,
        icon: Sparkles,
      });
    }

    if (olderPeriod) {
      const olderBookings = toNumber(
        olderPeriod.data.totalBookings
      );

      if (
        currentBookings > previousBookings &&
        currentBookings > olderBookings
      ) {
        items.push({
          date: currentPeriod.label,
          title: "Recent booking milestone",
          description: `${currentPeriod.label} recorded more bookings than both ${previousPeriod.label} and ${olderPeriod.label}.`,
          icon: Trophy,
        });
      }
    }

    return items.slice(0, 4);
  }, [currentPeriod, previousPeriod, olderPeriod]);

  return (
    <section className="business-timeline-card">
      <div className="business-timeline-header">
        <span className="module-label">
          Recent Performance
        </span>

        <h3>Business Timeline</h3>

        {currentPeriod && previousPeriod && (
          <small>
            {currentPeriod.label} compared with{" "}
            {previousPeriod.label}
          </small>
        )}
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {!error && (
        <div className="timeline-list">
          {isLoading
            ? Array.from({ length: 3 }).map(
                (_, index) => (
                  <div
                    className="timeline-item"
                    key={index}
                  >
                    <div className="timeline-icon">
                      <CircleDollarSign size={16} />
                    </div>

                    <div className="timeline-content">
                      <span>Loading</span>
                      <strong>
                        Analysing performance...
                      </strong>
                      <p>
                        Generating the latest business
                        timeline.
                      </p>
                    </div>
                  </div>
                )
              )
            : timelineItems.length > 0
              ? timelineItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      className="timeline-item"
                      key={`${item.date}-${item.title}`}
                    >
                      <div className="timeline-icon">
                        <Icon size={16} />
                      </div>

                      <div className="timeline-content">
                        <span>{item.date}</span>
                        <strong>{item.title}</strong>
                        <p>{item.description}</p>
                      </div>
                    </div>
                  );
                })
              : (
                <div className="timeline-item">
                  <div className="timeline-icon">
                    <CalendarDays size={16} />
                  </div>

                  <div className="timeline-content">
                    <span>No data</span>
                    <strong>
                      No timeline events available
                    </strong>
                    <p>
                      Upload hotel reports to generate
                      live performance milestones.
                    </p>
                  </div>
                </div>
              )}
        </div>
      )}
    </section>
  );
}