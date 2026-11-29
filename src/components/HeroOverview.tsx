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

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

function calculateChange(
  currentValue: number,
  previousValue: number,
): number | null {
  if (previousValue <= 0) {
    return null;
  }

  return (
    ((currentValue - previousValue) / previousValue) *
    100
  );
}

function createBusinessScore(
  revenueChange: number | null,
  occupancyRate: number,
  bookingChange: number | null,
): number {
  const occupancyScore = Math.min(
    Math.max((occupancyRate / 75) * 100, 0),
    100,
  );

  const revenueScore =
    revenueChange === null
      ? 50
      : Math.min(Math.max(50 + revenueChange, 0), 100);

  const bookingScore =
    bookingChange === null
      ? 50
      : Math.min(Math.max(50 + bookingChange, 0), 100);

  return Math.round(
    occupancyScore * 0.45 +
      revenueScore * 0.35 +
      bookingScore * 0.2,
  );
}

function getScoreDetails(score: number) {
  if (score >= 85) {
    return {
      label: "Excellent performance",
      className: "excellent",
    };
  }

  if (score >= 70) {
    return {
      label: "Strong performance",
      className: "strong",
    };
  }

  if (score >= 50) {
    return {
      label: "Stable performance",
      className: "stable",
    };
  }

  return {
    label: "Needs attention",
    className: "attention",
  };
}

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

  const previousBookings =
    previousData?.totalBookings ?? 0;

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

  const revenueChange = calculateChange(
    totalRevenue,
    previousRevenue,
  );

  const bookingChange = calculateChange(
    totalBookings,
    previousBookings,
  );

  const businessScore = createBusinessScore(
    revenueChange,
    occupancyRate,
    bookingChange,
  );

  const scoreDetails =
    getScoreDetails(businessScore);

  const mostBookedRoom =
    currentData?.roomStatsSummary?.mostBookedRoom;

  const roomType =
    mostBookedRoom?.roomType ?? "Room inventory";

  const roomBookings =
    mostBookedRoom?.monthlyBookings ?? 0;

  const strongestFoodAndBeverageDepartment =
    barRevenue >= kitchenRevenue ? "Bar" : "Kitchen";

  const strongestDepartmentRevenue = Math.max(
    barRevenue,
    kitchenRevenue,
  );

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

          <h2>Good evening, Nicholas.</h2>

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

        <div
          className={`business-score business-score--${scoreDetails.className}`}
        >
          <span>Overall Business Score</span>

          <div className="business-score-value">
            <strong>{businessScore}</strong>
            <small>/ 100</small>
          </div>

          <p>{scoreDetails.label}</p>

          <small>
            Calculated from revenue, occupancy and
            booking performance
          </small>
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

          <strong>
            {strongestFoodAndBeverageDepartment} is the
            leading department
          </strong>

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