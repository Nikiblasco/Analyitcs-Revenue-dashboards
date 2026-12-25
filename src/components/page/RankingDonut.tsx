import { useState, type KeyboardEvent } from "react";

import { formatNaira } from "../../lib/format";
import {
  buildSegments,
  type RankingItem,
} from "../../lib/rankingSegments";

const SIZE = 180;
const OUTER = 90;
const INNER = 56; // about 62% of the outer radius
const STROKE = OUTER - INNER;
const RADIUS = (OUTER + INNER) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3.5;

function percentText(share: number): string {
  return `${share.toFixed(1)}%`;
}

type RankingDonutProps = {
  items: readonly RankingItem[];
  /** Centre label while nothing is highlighted, e.g. "Kitchen revenue". */
  totalLabel: string;
  /** Used in the spoken summary, e.g. "Kitchen revenue". */
  subject: string;
};

/*
 * Compact donut + legend for a revenue ranking. Hover, tap or keyboard
 * focus on a legend row (or a ring segment) shows that item's name, amount
 * and share in the centre. The legend always carries names and values, so
 * colour is never the only identifier.
 */
export default function RankingDonut({
  items,
  totalLabel,
  subject,
}: RankingDonutProps) {
  const { segments, total } = buildSegments(items);

  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);

  if (segments.length === 0) {
    return null;
  }

  const active = hovered ?? pinned;
  const activeSegment = active !== null ? segments[active] : null;

  const top = segments[0];

  const summary = `${subject} ${formatNaira(total)}. Largest share: ${top.name}, ${percentText(top.share)}.`;

  function toggle(index: number) {
    setPinned((current) => (current === index ? null : index));
  }

  function onRowKeyDown(event: KeyboardEvent<HTMLLIElement>, index: number) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle(index);
    }
  }

  return (
    <div className="rank-donut">
      <div className="rank-donut__chart">
        <svg
          className="rank-donut__svg"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={summary}
          focusable="false"
        >
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke="var(--track)"
              strokeWidth={STROKE}
            />

            {segments.map((segment, index) => {
              const arc = (segment.share / 100) * CIRCUMFERENCE;
              const length =
                segments.length === 1 ? arc : Math.max(0.5, arc - GAP);
              const start = (segment.startShare / 100) * CIRCUMFERENCE;

              const state =
                active === null
                  ? ""
                  : active === index
                    ? " is-active"
                    : " is-dim";

              return (
                <circle
                  key={segment.key}
                  className={`rank-donut__seg${state}`}
                  cx={SIZE / 2}
                  cy={SIZE / 2}
                  r={RADIUS}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={STROKE}
                  strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
                  strokeDashoffset={-(start + (arc - length) / 2)}
                  onMouseEnter={() => setHovered(index)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => toggle(index)}
                />
              );
            })}
          </g>
        </svg>

        <div className="rank-donut__centre" aria-hidden="true">
          {activeSegment ? (
            <>
              <span className="rank-donut__name">{activeSegment.name}</span>
              <span className="rank-donut__amount">
                {formatNaira(activeSegment.value)}
              </span>
              <span className="rank-donut__share">
                {percentText(activeSegment.share)}
              </span>
            </>
          ) : (
            <>
              <span className="rank-donut__name">{totalLabel}</span>
              <span className="rank-donut__amount">{formatNaira(total)}</span>
            </>
          )}
        </div>
      </div>

      <ul className="rank-donut__legend">
        {segments.map((segment, index) => (
          <li
            key={segment.key}
            className={
              active === index
                ? "rank-donut__row is-active"
                : "rank-donut__row"
            }
            tabIndex={0}
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            onClick={() => toggle(index)}
            onKeyDown={(event) => onRowKeyDown(event, index)}
          >
            <span
              className="rank-donut__dot"
              style={{ backgroundColor: segment.color }}
              aria-hidden="true"
            />

            <span className="rank-donut__row-name" title={segment.name}>
              {segment.name}
            </span>

            <span className="rank-donut__row-value">
              {formatNaira(segment.value)}
            </span>

            <span className="rank-donut__row-share">
              {percentText(segment.share)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
