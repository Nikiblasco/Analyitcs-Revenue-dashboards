import BusinessHealth from "../components/BusinessHealth";
import Opportunities from "../components/Opportunities";
import BusinessInsights from "../components/BusinessInsights";
import BusinessTimeline from "../components/BusinessTimeline";
import TomorrowsOutlook from "../components/TomorrowsOutlook";
import RevenueSources from "../components/RevenueSources";
import RevenueChart from "../components/RevenueChart";
import HeroOverview from "../components/HeroOverview";
import ExecutiveSummary from "../components/ExecutiveSummary";
import StatCard from "../components/StatCard";
import { useAnalytics } from "../context/AnalyticsContext";
import {
  BedDouble,
  CircleDollarSign,
  TrendingUp,
  Users,
} from "lucide-react";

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

function DashboardContent() {
  const {
    currentPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const analytics = currentPeriod?.data ?? null;

  const totalRevenue = analytics
    ? toNumber(
        analytics.revenueSources?.total ??
          analytics.totalRevenue
      )
    : 0;

  const revenueValue = isLoading
    ? "Loading..."
    : analytics
      ? formatNaira(totalRevenue)
      : "Unavailable";

  const bookingsValue = isLoading
    ? "Loading..."
    : analytics
      ? toNumber(
          analytics.totalBookings
        ).toLocaleString("en-US")
      : "Unavailable";

  const occupancyValue = isLoading
    ? "Loading..."
    : analytics
      ? `${toNumber(
          analytics.occupancyRate
        ).toFixed(1)}%`
      : "Unavailable";

  const guestsValue = isLoading
    ? "Loading..."
    : analytics
      ? toNumber(
          analytics.uniqueGuests
        ).toLocaleString("en-US")
      : "Unavailable";

  const periodLabel =
    currentPeriod?.label ?? "Latest period";

  return (
    <>
      <HeroOverview />

      <section className="dashboard-page">
        <div className="dashboard-body">
          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          <ExecutiveSummary />

          <div className="stats-grid">
            <StatCard
              title="Total Revenue"
              value={revenueValue}
              change={periodLabel}
              icon={CircleDollarSign}
            />

            <StatCard
              title="Total Bookings"
              value={bookingsValue}
              change={periodLabel}
              icon={BedDouble}
            />

            <StatCard
              title="Occupancy Rate"
              value={occupancyValue}
              change={periodLabel}
              icon={TrendingUp}
            />

            <StatCard
              title="Guests"
              value={guestsValue}
              change="Unique named guests"
              icon={Users}
            />
          </div>

          <BusinessHealth />

          <div className="analytics-grid">
            <div className="analytics-main">
              <RevenueChart />
            </div>

            <div className="analytics-side">
              <RevenueSources />
            </div>
          </div>

          <div className="secondary-analytics-grid">
            <TomorrowsOutlook />
            <BusinessTimeline />
          </div>

          <div className="decision-grid">
            <BusinessInsights />
            <Opportunities />
          </div>
        </div>
      </section>
    </>
  );
}
  function Dashboard() {
  return <DashboardContent />;
}

export default Dashboard;