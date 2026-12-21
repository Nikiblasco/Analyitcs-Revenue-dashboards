import type { CSSProperties } from "react";

import { formatNumber } from "../../lib/format";
import type { OverviewModel } from "../../lib/overview";

const SIZE = 132;
const STROKE = 15;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type RoomDonutProps = {
  model: OverviewModel;
};

/** Room status: occupied vs vacant room-nights, with the percent inside. */
export default function RoomDonut({ model }: RoomDonutProps) {
  const { nightsBooked, nightsAvailable, nightsVacant, occupancy } =
    model;

  const share =
    nightsAvailable > 0
      ? Math.min(1, nightsBooked / nightsAvailable)
      : 0;

  const percent = Math.round(occupancy);

  const label =
    nightsAvailable > 0
      ? `Room status: ${formatNumber(nightsBooked)} of ${formatNumber(nightsAvailable)} room-nights occupied, ${percent} percent`
      : `Room status: ${percent} percent occupied`;

  return (
    <section className="ov-card donut-card">
      <h2 className="ov-label">Room status</h2>

      <div className="donut">
        <div className="donut__chart" role="img" aria-label={label}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            aria-hidden="true"
            focusable="false"
          >
            <circle
              className="donut__track"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeWidth={STROKE}
              fill="none"
            />
            <circle
              className="donut__value"
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              strokeWidth={STROKE}
              fill="none"
              strokeLinecap="round"
              strokeDasharray={`${CIRCUMFERENCE * share} ${CIRCUMFERENCE}`}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              style={
                { "--circ": CIRCUMFERENCE } as CSSProperties
              }
            />
          </svg>

          <div className="donut__centre">
            <span className="donut__percent">{percent}%</span>
            <span className="donut__caption">occupied</span>
          </div>
        </div>

        <ul className="donut__legend">
          <li>
            <span className="dot dot--sage" aria-hidden="true" />
            <span className="donut__legend-text">
              Occupied
              <strong>{formatNumber(nightsBooked)} room-nights</strong>
            </span>
          </li>

          <li>
            <span className="dot dot--track" aria-hidden="true" />
            <span className="donut__legend-text">
              Vacant
              <strong>{formatNumber(nightsVacant)} room-nights</strong>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
