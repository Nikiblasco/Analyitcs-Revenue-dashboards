import { useAnalytics } from "../context/AnalyticsContext";
import LodgingRevenueTrend from "../components/lodging/LodgingRevenueTrend";
import OccupancyAnalytics from "../components/lodging/OccupancyAnalytics";
import RoomPerformance from "../components/lodging/RoomPerformance";
import BookingTrends from "../components/lodging/BookingTrends";
import RoomAnalytics from "../components/lodging/RoomAnalytics";

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export default function Lodging() {
  const { currentPeriod, isLoading, error } =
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
      <header className="page-header">
        <div>
          <p className="chart-label">
            DEPARTMENT ANALYTICS
          </p>

          <h1>Lodging Analytics</h1>

          <p>
            Accommodation revenue, occupancy,
            room performance and booking trends.
          </p>

          {currentPeriod ? (
            <p className="chart-summary">
              Showing {currentPeriod.label}
            </p>
          ) : null}
        </div>
      </header>

      {isLoading ? (
        <section className="chart-card">
          <p>Loading lodging analytics...</p>
        </section>
      ) : null}

      {!isLoading && error ? (
        <section className="chart-card">
          <p className="chart-error">
            {error}
          </p>
        </section>
      ) : null}

      {!isLoading &&
      !error &&
      currentPeriod ? (
        <>
          <section className="lodging-kpi-grid">
            <article className="stat-card">
              <p className="chart-label">
                LODGING REVENUE
              </p>

              <h2>
                {formatNaira(lodgingRevenue)}
              </h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                OCCUPANCY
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
                REVPAR
              </p>

              <h2>{formatNaira(revPAR)}</h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                BOOKINGS
              </p>

              <h2>{totalBookings}</h2>
            </article>

            <article className="stat-card">
              <p className="chart-label">
                ROOM NIGHTS
              </p>

              <h2>{totalRoomNights}</h2>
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