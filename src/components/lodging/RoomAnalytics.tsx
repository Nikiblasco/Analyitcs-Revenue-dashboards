import {
  AlertTriangle,
  BedDouble,
  Crown,
  Medal,
  TrendingUp,
  LayoutGrid,
} from "lucide-react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { formatNaira, formatPercent } from "../../lib/format";

type RoomStat = {
  roomType: string;
  roomCount: number;
  nightlyRate: number;

  monthlyBookings: number;
  yearlyBookings: number;

  monthlyRevenue: number;
  yearlyRevenue: number;

  monthlyRoomNights: number;
  yearlyRoomNights: number;

  monthlyOccupancyRate: number;
  yearlyOccupancyRate: number;
};

type RoomStatsSummary = {
  mostBookedRoom: {
    roomType: string;
    monthlyBookings: number;
    yearlyBookings: number;
  } | null;

  highestRevenueRoom: {
    roomType: string;
    monthlyRevenue: number;
    yearlyRevenue: number;
  } | null;

  highestOccupancyRoom: {
    roomType: string;
    monthlyOccupancyRate: number;
    yearlyOccupancyRate: number;
  } | null;

  leastBookedRoom: {
    roomType: string;
    monthlyBookings: number;
    yearlyBookings: number;
  } | null;
};

function getRoomIcon(roomType: string) {
  if (
    roomType.toLowerCase().includes("king")
  ) {
    return <Crown size={20} />;
  }

  return <BedDouble size={20} />;
}

export default function RoomAnalytics() {
  const {
    currentPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const analyticsData = currentPeriod?.data;

  const roomStats =
    (analyticsData?.roomStats ??
      []) as RoomStat[];

  const roomStatsSummary =
    (analyticsData?.roomStatsSummary ??
      null) as RoomStatsSummary | null;

  if (isLoading) {
    return (
      <section className="room-analytics-section">
        <div className="room-analytics-heading">
          <div>
            <span className="room-analytics-eyebrow">
              Room activity
            </span>

            <h2>Room Analytics</h2>

            <p>
              Loading room booking performance…
            </p>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <LayoutGrid size={19} />
          </span>
        </div>

        <div className="room-analytics-loading-grid">
          <div className="room-analytics-loading-card" />
          <div className="room-analytics-loading-card" />
          <div className="room-analytics-loading-card" />
          <div className="room-analytics-loading-card" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="room-analytics-section">
        <div className="room-analytics-heading">
          <div>
            <span className="room-analytics-eyebrow">
              Room activity
            </span>

            <h2>Room Analytics</h2>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <LayoutGrid size={19} />
          </span>
        </div>

        <div className="room-analytics-error">
          <strong>
            Unable to load room analytics
          </strong>

          <p>{error}</p>
        </div>
      </section>
    );
  }

  if (roomStats.length === 0) {
    return (
      <section className="room-analytics-section">
        <div className="room-analytics-heading">
          <div>
            <span className="room-analytics-eyebrow">
              Room activity
            </span>

            <h2>Room Analytics</h2>

            <p>
              No room analytics are available for
              this period.
            </p>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <LayoutGrid size={19} />
          </span>
        </div>
      </section>
    );
  }

  const zeroBookingRooms =
    roomStats.filter(
      (room) => room.monthlyBookings === 0,
    );

  return (
    <section className="room-analytics-section">
      <div className="room-analytics-heading">
        <div>
          <span className="room-analytics-eyebrow">
            Room activity
          </span>

          <h2>Room Analytics</h2>

          <p>
            Monthly and yearly booking performance
            by room type.
          </p>
        </div>

        <div className="room-analytics-period">
          {currentPeriod?.label ??
            "Selected period"}
        </div>
      <span className="icon-bubble" aria-hidden="true">
            <LayoutGrid size={19} />
          </span>
        </div>

      <div className="room-analytics-grid">
        {roomStats.map((room) => {
          const occupancyWidth = Math.min(
            100,
            Math.max(
              0,
              room.monthlyOccupancyRate,
            ),
          );

          return (
            <article
              className="room-analytics-card"
              key={room.roomType}
            >
              <div className="room-analytics-card-header">
                <div className="room-analytics-room">
                  <div className="room-analytics-icon">
                    {getRoomIcon(room.roomType)}
                  </div>

                  <div>
                    <span>Room type</span>
                    <h3>{room.roomType}</h3>
                  </div>
                </div>

                <div className="room-analytics-room-count">
                  {room.roomCount}{" "}
                  {room.roomCount === 1
                    ? "room"
                    : "rooms"}
                </div>
              </div>

              <div className="room-analytics-primary">
                <div>
                  <span>Monthly bookings</span>

                  <strong>
                    {room.monthlyBookings}
                  </strong>

                  <small>
                    {room.monthlyRoomNights} room
                    nights sold
                  </small>
                </div>

                <div>
                  <span>Yearly bookings</span>

                  <strong>
                    {room.yearlyBookings}
                  </strong>

                  <small>
                    {room.yearlyRoomNights} room
                    nights sold
                  </small>
                </div>
              </div>

              <div className="room-analytics-revenue-grid">
                <div>
                  <span>Monthly revenue</span>

                  <strong>
                    {formatNaira(
                      room.monthlyRevenue,
                    )}
                  </strong>
                </div>

                <div>
                  <span>Yearly revenue</span>

                  <strong>
                    {formatNaira(
                      room.yearlyRevenue,
                    )}
                  </strong>
                </div>
              </div>

              <div className="room-analytics-occupancy">
                <div className="room-analytics-occupancy-header">
                  <div>
                    <span>
                      Monthly occupancy
                    </span>

                    <strong>
                      {formatPercent(
                        room.monthlyOccupancyRate,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Yearly occupancy
                    </span>

                    <strong>
                      {formatPercent(
                        room.yearlyOccupancyRate,
                      )}
                    </strong>
                  </div>
                </div>

                <div className="room-analytics-progress-track">
                  <div
                    className="room-analytics-progress-fill"
                    style={{
                      width: `${occupancyWidth}%`,
                    }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="room-analytics-summary-grid">
        <article className="room-analytics-summary-card">
          <div className="room-analytics-summary-icon">
            <Medal size={21} />
          </div>

          <div>
            <span>Most booked room</span>

            <strong>
              {roomStatsSummary?.mostBookedRoom
                ?.roomType ?? "Not available"}
            </strong>

            <p>
              {roomStatsSummary?.mostBookedRoom
                ? `${roomStatsSummary.mostBookedRoom.monthlyBookings} bookings this period and ${roomStatsSummary.mostBookedRoom.yearlyBookings} this year.`
                : "Booking activity is not available."}
            </p>
          </div>
        </article>

        <article className="room-analytics-summary-card">
          <div className="room-analytics-summary-icon">
            <TrendingUp size={21} />
          </div>

          <div>
            <span>Highest revenue room</span>

            <strong>
              {roomStatsSummary?.highestRevenueRoom
                ?.roomType ?? "Not available"}
            </strong>

            <p>
              {roomStatsSummary?.highestRevenueRoom
                ? `${formatNaira(
                    roomStatsSummary
                      .highestRevenueRoom
                      .monthlyRevenue,
                  )} this period and ${formatNaira(
                    roomStatsSummary
                      .highestRevenueRoom
                      .yearlyRevenue,
                  )} this year.`
                : "Revenue performance is not available."}
            </p>
          </div>
        </article>

        <article className="room-analytics-summary-card">
          <div className="room-analytics-summary-icon">
            <Crown size={21} />
          </div>

          <div>
            <span>Highest occupancy</span>

            <strong>
              {roomStatsSummary
                ?.highestOccupancyRoom
                ?.roomType ?? "Not available"}
            </strong>

            <p>
              {roomStatsSummary
                ?.highestOccupancyRoom
                ? `${formatPercent(
                    roomStatsSummary
                      .highestOccupancyRoom
                      .monthlyOccupancyRate,
                  )} occupancy this period.`
                : "Occupancy performance is not available."}
            </p>
          </div>
        </article>

        <article className="room-analytics-summary-card">
          <div className="room-analytics-summary-icon">
            <AlertTriangle size={21} />
          </div>

          <div>
            <span>Least booked room</span>

            <strong>
              {roomStatsSummary?.leastBookedRoom
                ?.roomType ?? "Not available"}
            </strong>

            <p>
              {roomStatsSummary?.leastBookedRoom
                ? `${roomStatsSummary.leastBookedRoom.monthlyBookings} bookings this period and ${roomStatsSummary.leastBookedRoom.yearlyBookings} this year.`
                : "Booking activity is not available."}
            </p>
          </div>
        </article>
      </div>

      {zeroBookingRooms.length > 0 && (
        <div className="room-analytics-attention">
          <div className="room-analytics-attention-icon">
            <AlertTriangle size={22} />
          </div>

          <div>
            <span>Needs attention</span>

            <h3>
              {zeroBookingRooms
                .map((room) => room.roomType)
                .join(", ")}
            </h3>

            <p>
              {zeroBookingRooms.length === 1
                ? "This room type recorded no bookings during the selected period."
                : "These room types recorded no bookings during the selected period."}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}