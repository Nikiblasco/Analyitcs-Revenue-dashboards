import {
  BarChart3,
  BedDouble,
  CalendarDays,
  Clock3,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAnalytics } from "../context/AnalyticsContext";
import { GREETING_NAME } from "../config";
import {
  calculateComparableChange,
  formatNaira,
  formatPercent,
} from "../lib/format";
import { getGreeting } from "../lib/greeting";

export default function HeroOverview() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const [currentTime, setCurrentTime] = useState(
    new Date(),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const formattedDate =
    currentTime.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });

  const formattedTime =
    currentTime.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });

  const currentData = currentPeriod?.data;
  const previousData = previousPeriod?.data;

  const totalRevenue =
    currentData?.revenueSources?.total ??
    currentData?.totalRevenue ??
    0;

  const previousRevenue =
    previousData?.revenueSources?.total ??
    previousData?.totalRevenue ??
    0;

  const occupancyRate =
    currentData?.occupancyRate ?? 0;

  const totalBookings =
    currentData?.totalBookings ?? 0;

  const barRevenue =
    currentData?.barAnalytics?.totalRevenue ??
    currentData?.barRevenue ??
    currentData?.revenueSources?.bar ??
    0;

  const kitchenRevenue =
    currentData?.kitchenAnalytics?.totalRevenue ??
    currentData?.kitchenRevenue ??
    currentData?.revenueSources?.kitchen ??
    0;

  const revenueChange = calculateComparableChange(
    totalRevenue,
    previousRevenue,
  );

  const mostBookedRoom =
    currentData?.roomStatsSummary?.mostBookedRoom;

  const roomType =
    mostBookedRoom?.roomType ?? "Room inventory";

  const roomBookings =
    mostBookedRoom?.monthlyBookings ?? 0;

  const strongestDepartmentRevenue = Math.max(
    barRevenue,
    kitchenRevenue,
  );

  const hasFoodAndBeverageSales =
    strongestDepartmentRevenue > 0;

  // Treat amounts within half a kobo as equal so float
  // rounding never invents a leader.
  const isFoodAndBeverageTied =
    Math.abs(barRevenue - kitchenRevenue) < 0.005;

  const strongestFoodAndBeverageDepartment =
    !hasFoodAndBeverageSales || isFoodAndBeverageTied
      ? null
      : barRevenue > kitchenRevenue
        ? "Bar"
        : "Kitchen";

  const foodAndBeverageHeadline = !hasFoodAndBeverageSales
    ? "No food and beverage sales recorded yet."
    : strongestFoodAndBeverageDepartment === null
      ? "Bar and Kitchen are tied"
      : `${strongestFoodAndBeverageDepartment} is the leading department`;

  const reportingPeriod =
    currentPeriod?.label ?? "Current period";

  if (isLoading && !currentPeriod) {
    return (
      <section className="executive-brief">
        <div className="executive-loading">
          <Sparkles size={20} />
          <p>Preparing your executive brief...</p>
        </div>
      </section>
    );
  }

  if (error && !currentPeriod) {
    return (
      <section className="executive-brief">
        <div className="executive-loading">
          <p>Unable to load the executive brief.</p>
          <small>{error}</small>
        </div>
      </section>
    );
  }

  return (
    <section className="executive-brief">
      <div className="executive-brief-top">
        <div>
          <span className="executive-label">
            <Sparkles size={15} />
            Live Executive Brief
          </span>

          <h2>{getGreeting(currentTime, GREETING_NAME)}</h2>

          <p>
            Here is your business performance for{" "}
            {reportingPeriod}.
          </p>
        </div>

        <div className="executive-date">
          <span>
            <CalendarDays size={16} />
            {formattedDate}
          </span>

          <span>
            <Clock3 size={16} />
            {formattedTime}
          </span>
        </div>
      </div>

      <div className="executive-summary-grid">
        <div className="summary-item">
          <span>Revenue</span>

          <strong>
            {formatNaira(totalRevenue)} generated
          </strong>

          <p>
            {revenueChange === null ? (
              `Live total for ${reportingPeriod}.`
            ) : (
              <>
                {revenueChange >= 0 ? (
                  <TrendingUp size={15} />
                ) : (
                  <TrendingDown size={15} />
                )}{" "}
                {Math.abs(revenueChange).toFixed(1)}%{" "}
                {revenueChange >= 0 ? "above" : "below"}{" "}
                the previous period.
              </>
            )}
          </p>
        </div>

        <div className="summary-item">
          <span>Occupancy</span>

          <strong>
            {formatPercent(occupancyRate)} occupancy
          </strong>

          <p>
            <BedDouble size={15} />
            {totalBookings.toLocaleString()} bookings
            recorded this period.
          </p>
        </div>

        <div className="summary-item">
          <span>Food &amp; Beverage</span>

          <strong>{foodAndBeverageHeadline}</strong>

          <p>
            <BarChart3 size={15} />
            {formatNaira(strongestDepartmentRevenue)}{" "}
            generated this period.
          </p>
        </div>

        <div className="summary-item summary-insight">
          <span>Business Insight</span>

          <strong>
            {roomType} is the most booked room type
          </strong>

          <p>
            {roomBookings > 0
              ? `${roomBookings} bookings recorded during ${reportingPeriod}.`
              : "Room performance will appear as bookings are recorded."}
          </p>
        </div>
      </div>
    </section>
  );
}