import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Info } from "lucide-react";

import { TOTAL_ROOMS } from "../../config";
import { useBackToClose } from "../../hooks/useBackToClose";
import { formatRangeCompact } from "../../lib/dates";
import { formatNumber } from "../../lib/format";
import type { OverviewModel } from "../../lib/overview";

const SIZE = 132;
const STROKE = 15;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

type RoomDonutProps = {
  model: OverviewModel;
};

/** Small (i) button that opens a one-line explanation. Escape closes it. */
function InfoPopover({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();

  useBackToClose(open, () => setOpen(false));

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <span className="info" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="info__button"
        aria-label="What is a room-night?"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <Info size={16} aria-hidden="true" />
      </button>

      {open && (
        <span className="info__popover" id={popoverId} role="note">
          {text}
        </span>
      )}
    </span>
  );
}

/**
 * Room occupancy: nights sold vs nights unsold for the period. Every number
 * comes from model.period.days (counted once, in lib/dates.ts) and
 * TOTAL_ROOMS, so the percentage, the legend and the sentence always agree.
 */
export default function RoomDonut({ model }: RoomDonutProps) {
  const {
    nightsBooked,
    nightsAvailable,
    nightsVacant,
    nightsPercent,
    occupancy,
    averageRooms,
    fullestNight,
    period,
  } = model;

  const hasPeriod = nightsAvailable > 0 && period !== null;

  // Without a known period fall back to the API's own percentage.
  const percentValue = hasPeriod ? nightsPercent : occupancy;
  const share = Math.max(0, Math.min(1, percentValue / 100));
  const percent = Math.round(percentValue);

  const days = period?.days ?? 0;
  const nightsWord = days === 1 ? "night" : "nights";

  const label = hasPeriod
    ? `Room occupancy: ${formatNumber(nightsBooked)} of ${formatNumber(nightsAvailable)} room-nights sold, ${percent} percent`
    : `Room occupancy: ${percent} percent of nights sold`;

  return (
    <section className="ov-card donut-card">
      <div className="donut-card__head">
        <h2 className="ov-label">Room occupancy</h2>

        <InfoPopover text="A room-night is one room occupied for one night." />
      </div>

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
            <span className="donut__caption">of nights sold</span>
          </div>
        </div>

        <ul className="donut__legend">
          <li>
            <span className="dot dot--sage" aria-hidden="true" />
            <span className="donut__legend-text">
              Nights sold
              <strong>{formatNumber(nightsBooked)} room-nights</strong>
            </span>
          </li>

          <li>
            <span className="dot dot--track" aria-hidden="true" />
            <span className="donut__legend-text">
              Nights unsold
              <strong>{formatNumber(nightsVacant)} room-nights</strong>
            </span>
          </li>
        </ul>
      </div>

      {hasPeriod && (
        <div className="donut-card__text">
          <p className="donut-card__lead">
            About {averageRooms.toFixed(1)} of your {TOTAL_ROOMS} rooms were
            occupied on an average night
          </p>

          <p className="donut-card__detail">
            {formatNumber(nightsBooked)} of {formatNumber(nightsAvailable)}{" "}
            room-nights sold ({TOTAL_ROOMS} rooms × {days} {nightsWord})
          </p>

          {fullestNight && (
            <p className="donut-card__detail">
              Fullest night: {fullestNight.rooms} of {TOTAL_ROOMS} rooms on{" "}
              {formatRangeCompact(fullestNight.ymd, fullestNight.ymd)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
