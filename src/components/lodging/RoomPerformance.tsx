import {
  BedDouble,
  Building2,
  Crown,
  Layers3,
  TrendingUp,
} from "lucide-react";

import { useAnalytics } from "../../context/AnalyticsContext";

type RoomTypeConfig = {
  roomType: string;
  roomCount: number;
  nightlyRate: number;
};

const roomTypes: RoomTypeConfig[] = [
  {
    roomType: "King Suite",
    roomCount: 1,
    nightlyRate: 50000,
  },
  {
    roomType: "Queen Suite",
    roomCount: 1,
    nightlyRate: 40000,
  },
  {
    roomType: "Deluxe Room",
    roomCount: 6,
    nightlyRate: 30000,
  },
  {
    roomType: "Standard Room",
    roomCount: 1,
    nightlyRate: 23000,
  },
];

function formatNaira(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function getPeriodDayCount(
  start?: string,
  end?: string,
): number {
  if (!start || !end) {
    return 0;
  }

  const startDate = new Date(
    `${start}T00:00:00`,
  );

  const endDate = new Date(
    `${end}T00:00:00`,
  );

  const difference =
    endDate.getTime() -
    startDate.getTime();

  if (!Number.isFinite(difference)) {
    return 0;
  }

  return (
    Math.floor(
      difference / (1000 * 60 * 60 * 24),
    ) + 1
  );
}

export default function RoomPerformance() {
  const {
    currentPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const periodDays = getPeriodDayCount(
    currentPeriod?.start,
    currentPeriod?.end,
  );

  const totalRooms = roomTypes.reduce(
    (total, room) =>
      total + room.roomCount,
    0,
  );

  const maximumNightlyRevenue =
    roomTypes.reduce(
      (total, room) =>
        total +
        room.roomCount * room.nightlyRate,
      0,
    );

  const maximumPeriodRevenue =
    maximumNightlyRevenue * periodDays;

  const highestPricedRoom =
    roomTypes.reduce((highest, room) =>
      room.nightlyRate >
      highest.nightlyRate
        ? room
        : highest,
    );

  const largestInventory =
    roomTypes.reduce((largest, room) =>
      room.roomCount > largest.roomCount
        ? room
        : largest,
    );

  if (isLoading) {
    return (
      <section className="room-performance-section">
        <div className="room-performance-heading">
          <div>
            <span className="room-performance-eyebrow">
              Room analysis
            </span>

            <h2>Room Performance</h2>

            <p>
              Loading room inventory
              information…
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="room-performance-section">
        <div className="room-performance-heading">
          <div>
            <span className="room-performance-eyebrow">
              Room analysis
            </span>

            <h2>Room Performance</h2>
          </div>
        </div>

        <div className="room-performance-error">
          <strong>
            Unable to load room analytics
          </strong>

          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="room-performance-section">
      <div className="room-performance-heading">
        <div>
          <span className="room-performance-eyebrow">
            Room analysis
          </span>

          <h2>Room Performance</h2>

          <p>
            Room inventory and revenue capacity for{" "}
            {currentPeriod?.label ??
              "the selected period"}.
          </p>
        </div>

        <div className="room-performance-status">
          <Building2 size={16} />

          <span>{totalRooms} rooms</span>
        </div>
      </div>

      <div className="room-performance-overview-grid">
        <article className="room-performance-overview-card">
          <div className="room-performance-overview-icon">
            <BedDouble size={20} />
          </div>

          <div>
            <span>Total rooms</span>

            <strong>{totalRooms}</strong>

            <small>
              Across {roomTypes.length} room
              types
            </small>
          </div>
        </article>

        <article className="room-performance-overview-card">
          <div className="room-performance-overview-icon">
            <TrendingUp size={20} />
          </div>

          <div>
            <span>
              Maximum nightly revenue
            </span>

            <strong>
              {formatNaira(
                maximumNightlyRevenue,
              )}
            </strong>

            <small>
              At full occupancy
            </small>
          </div>
        </article>

        <article className="room-performance-overview-card">
          <div className="room-performance-overview-icon">
            <Layers3 size={20} />
          </div>

          <div>
            <span>
              Total available room nights
            </span>

            <strong>
              {totalRooms * periodDays}
            </strong>

            <small>
              Across {periodDays}{" "}
              {periodDays === 1
                ? "day"
                : "days"}
            </small>
          </div>
        </article>

        <article className="room-performance-overview-card">
          <div className="room-performance-overview-icon">
            <Crown size={20} />
          </div>

          <div>
            <span>
              Maximum period revenue
            </span>

            <strong>
              {formatNaira(
                maximumPeriodRevenue,
              )}
            </strong>

            <small>
              At 100% occupancy
            </small>
          </div>
        </article>
      </div>

      <div className="room-performance-grid">
        {roomTypes.map((room) => {
          const inventoryShare =
            totalRooms > 0
              ? (room.roomCount /
                  totalRooms) *
                100
              : 0;

          const nightlyCapacity =
            room.roomCount *
            room.nightlyRate;

          const potentialRevenue =
            nightlyCapacity *
            periodDays;

          const isHighestPriced =
            room.roomType ===
            highestPricedRoom.roomType;

          const isLargestInventory =
            room.roomType ===
            largestInventory.roomType;

          return (
            <article
              className="room-performance-card"
              key={room.roomType}
            >
              <div className="room-performance-card-top">
                <div className="room-performance-room">
                  <div className="room-performance-icon">
                    {isHighestPriced ? (
                      <Crown size={20} />
                    ) : (
                      <BedDouble size={20} />
                    )}
                  </div>

                  <div>
                    <span>Room type</span>
                    <h3>{room.roomType}</h3>
                  </div>
                </div>

                <div className="room-performance-badges">
                  {isHighestPriced && (
                    <span className="room-performance-badge">
                      Highest rate
                    </span>
                  )}

                  {isLargestInventory && (
                    <span className="room-performance-badge">
                      Largest inventory
                    </span>
                  )}
                </div>
              </div>

              <div className="room-performance-revenue">
                <span>Nightly rate</span>

                <strong>
                  {formatNaira(
                    room.nightlyRate,
                  )}
                </strong>

                <small>
                  Per occupied room night
                </small>
              </div>

              <div className="room-performance-metrics">
                <div>
                  <span>Rooms</span>

                  <strong>
                    {room.roomCount}
                  </strong>
                </div>

                <div>
                  <span>
                    Inventory share
                  </span>

                  <strong>
                    {inventoryShare.toFixed(
                      1,
                    )}
                    %
                  </strong>
                </div>

                <div>
                  <span>
                    Nightly capacity
                  </span>

                  <strong>
                    {formatNaira(
                      nightlyCapacity,
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Potential revenue
                  </span>

                  <strong>
                    {formatNaira(
                      potentialRevenue,
                    )}
                  </strong>
                </div>
              </div>

              <div className="room-performance-progress">
                <div className="room-performance-progress-header">
                  <span>
                    Share of room inventory
                  </span>

                  <strong>
                    {inventoryShare.toFixed(
                      1,
                    )}
                    %
                  </strong>
                </div>

                <div className="room-performance-progress-track">
                  <div
                    className="room-performance-progress-fill"
                    style={{
                      width: `${inventoryShare}%`,
                    }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="room-performance-insights">
        <article>
          <div className="room-performance-insight-icon">
            <Crown size={20} />
          </div>

          <div>
            <span>Highest room rate</span>

            <strong>
              {highestPricedRoom.roomType}
            </strong>

            <p>
              Currently priced at{" "}
              {formatNaira(
                highestPricedRoom.nightlyRate,
              )}{" "}
              per occupied room night.
            </p>
          </div>
        </article>

        <article>
          <div className="room-performance-insight-icon">
            <Layers3 size={20} />
          </div>

          <div>
            <span>Largest inventory</span>

            <strong>
              {largestInventory.roomType}
            </strong>

            <p>
              Represents{" "}
              {largestInventory.roomCount} of
              the hotel&apos;s {totalRooms}{" "}
              rooms.
            </p>
          </div>
        </article>

        <article>
          <div className="room-performance-insight-icon">
            <TrendingUp size={20} />
          </div>

          <div>
            <span>
              Revenue capacity
            </span>

            <strong>
              {formatNaira(
                maximumPeriodRevenue,
              )}
            </strong>

            <p>
              Maximum room revenue for{" "}
              {currentPeriod?.label ??
                "the selected period"} at
              full occupancy.
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}