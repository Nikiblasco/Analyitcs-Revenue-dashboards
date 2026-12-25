import { RefreshCw } from "lucide-react";

import { useAnalytics } from "../context/AnalyticsContext";
import { formatNaira, formatPercent } from "../lib/format";
import PageHeader from "../components/page/PageHeader";
import LodgingRevenueTrend from "../components/lodging/LodgingRevenueTrend";
import OccupancyAnalytics from "../components/lodging/OccupancyAnalytics";
import RoomPerformance from "../components/lodging/RoomPerformance";
import BookingTrends from "../components/lodging/BookingTrends";
import RoomAnalytics from "../components/lodging/RoomAnalytics";

export default function Lodging() {
  const { currentPeriod, isLoading, error, refreshAnalytics } =
    useAnalytics();

  const data = currentPeriod?.data;

  const lodgingRevenue =
    data?.revenueSources?.lodging ??
    data?.lodgingRevenue ??
    0;

  const occupancyRate =
    data?.occupancyRate ?? 0;

  const averageDailyRate =
    data?.averageDailyRate ?? 0;

  const revPAR =
    data?.revPAR ?? 0;

  const totalBookings =
    data?.totalBookings ?? 0;

  const totalRoomNights =
    data?.totalRoomNights ?? 0;

  return (
    <main className="lodging-page">
      <PageHeader
        title="Lodging Analytics"
        description="Accommodation revenue, occupancy, room performance and booking trends."
        period={currentPeriod?.label}
      />

      {isLoading && !currentPeriod ? (
        <section className="chart-card" role="status">
          <p>Loading lodging analytics...</p>
        </section>
      ) : null}

      {!isLoading && error && !currentPeriod ? (
        <section className="chart-card state-card" role="alert">
          <p className="chart-error">
            {error}
          </p>

          <button
            type="button"
            className="pg-btn pg-btn--primary"
            onClick={refreshAnalytics}
          >
            <RefreshCw size={16} aria-hidden="true" />
            Try again
          </button>
        </section>
      ) : null}

      {currentPeriod ? (
        <>
          <section
            className="lodging-kpi-grid"
            aria-label="Lodging key figures"
          >
            <article className="stat-card">
              <p className="chart-label">
                Lodging revenue
              </p>

              <h2>
                {formatNaira(lodgingRevenue)}
              </h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                Occupancy
              </p>

              <h2>
                {formatPercent(occupancyRate)}
              </h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                ADR
              </p>

              <h2>
                {formatNaira(averageDailyRate)}
              </h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                RevPAR
              </p>

              <h2>{formatNaira(revPAR)}</h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                Bookings
              </p>

              <h2>{totalBookings}</h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                Room nights
              </p>

              <h2>{totalRoomNights}</h2>

              <small className="stat-card__sub">
                One room, one night
              </small>
            </article>
          </section>

          <LodgingRevenueTrend />
          <OccupancyAnalytics />
          <RoomPerformance />
          <RoomAnalytics />
          <BookingTrends />
        </>
      ) : null}

      {!isLoading &&
      !error &&
      !currentPeriod ? (
        <section className="chart-card">
          <p>
            No lodging analytics are available.
          </p>
        </section>
      ) : null}
    </main>
  );
}
