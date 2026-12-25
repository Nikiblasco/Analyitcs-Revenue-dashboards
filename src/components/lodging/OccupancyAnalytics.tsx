import {
  ArrowDownRight,
  ArrowUpRight,
  Gauge,
  Minus,
  Target,
} from "lucide-react";

import { OCCUPANCY_TARGET } from "../../config";
import { useAnalytics } from "../../context/AnalyticsContext";
import { formatPercent } from "../../lib/format";
import { NOT_AVAILABLE } from "../../lib/periods";

type TrendDirection =
  | "increase"
  | "decrease"
  | "stable";

function getTrendDirection(
  value: number,
): TrendDirection {
  if (value > 0) {
    return "increase";
  }

  if (value < 0) {
    return "decrease";
  }

  return "stable";
}

function trendHeadline(direction: TrendDirection): string {
  if (direction === "increase") {
    return "Occupancy is up.";
  }

  if (direction === "decrease") {
    return "Occupancy is down.";
  }

  return "Occupancy is steady.";
}

export default function OccupancyAnalytics() {
  const {
    currentPeriod,
    previousPeriod,
    isLoading,
    error,
  } = useAnalytics();

  const currentOccupancy =
    currentPeriod?.data.occupancyRate ?? 0;

  const previousOccupancy =
    previousPeriod?.data.occupancyRate ?? 0;

  // Without the previous period there is no change to report.
  const occupancyChange = previousPeriod
    ? currentOccupancy - previousOccupancy
    : 0;

  const occupancyChangePercent =
    previousOccupancy > 0
      ? (occupancyChange / previousOccupancy) *
        100
      : previousPeriod && currentOccupancy > 0
        ? 100
        : 0;

  const trendDirection =
    getTrendDirection(occupancyChange);

  /*
   * No target is invented: OCCUPANCY_TARGET (src/config.ts) is null until the
   * hotel sets one. With no target there is no target card, no "above / below
   * target" sentence and no progress bar.
   */
  const targetOccupancy = OCCUPANCY_TARGET;

  const targetDifference =
    targetOccupancy !== null
      ? currentOccupancy - targetOccupancy
      : 0;

  if (isLoading) {
    return (
      <section className="occupancy-section">
        <div className="occupancy-section-heading">
          <div>
            <span className="occupancy-eyebrow">
              Occupancy analysis
            </span>

            <h2>Occupancy Performance</h2>

            <p>
              Loading room occupancy
              performance…
            </p>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <Gauge size={19} />
          </span>
        </div>

        <div className="occupancy-loading-grid">
          <div className="occupancy-loading-card" />
          <div className="occupancy-loading-card" />
          <div className="occupancy-loading-card" />
          <div className="occupancy-loading-card" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="occupancy-section">
        <div className="occupancy-section-heading">
          <div>
            <span className="occupancy-eyebrow">
              Occupancy analysis
            </span>

            <h2>Occupancy Performance</h2>
          </div>
        <span className="icon-bubble" aria-hidden="true">
            <Gauge size={19} />
          </span>
        </div>

        <div className="occupancy-error">
          <strong>
            Unable to load occupancy data
          </strong>

          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="occupancy-section">
      <div className="occupancy-section-heading">
        <div>
          <span className="occupancy-eyebrow">
            Occupancy analysis
          </span>

          <h2>Occupancy Performance</h2>

          <p>
            {targetOccupancy !== null
              ? "Room utilization compared with the previous period and hotel target."
              : "Room utilization compared with the previous period."}
          </p>
        </div>

        <div className="occupancy-period-badge">
          {currentPeriod?.label ??
            "Current period"}
        </div>
      <span className="icon-bubble" aria-hidden="true">
            <Gauge size={19} />
          </span>
        </div>

      <div
        className={
          targetOccupancy !== null
            ? "occupancy-summary-grid"
            : "occupancy-summary-grid occupancy-summary-grid--3"
        }
      >
        <article className="occupancy-summary-card">
          <div className="occupancy-summary-icon">
            <Gauge size={20} />
          </div>

          <div>
            <span>Current occupancy</span>

            <strong>
              {formatPercent(
                currentOccupancy,
              )}
            </strong>

            <small>
              {currentPeriod?.label ??
                "Selected period"}
            </small>
          </div>
        </article>

        <article className="occupancy-summary-card">
          <div className="occupancy-summary-icon">
            <Gauge size={20} />
          </div>

          <div>
            <span>Previous occupancy</span>

            <strong>
              {previousPeriod
                ? formatPercent(previousOccupancy)
                : NOT_AVAILABLE}
            </strong>

            <small>
              {previousPeriod?.label ??
                "Previous period"}
            </small>
          </div>
        </article>

        <article className="occupancy-summary-card">
          <div className="occupancy-summary-icon">
            {trendDirection === "increase" ? (
              <ArrowUpRight size={20} />
            ) : trendDirection ===
              "decrease" ? (
              <ArrowDownRight size={20} />
            ) : (
              <Minus size={20} />
            )}
          </div>

          <div>
            <span>Occupancy change</span>

            <strong
              className={`occupancy-trend occupancy-trend-${trendDirection}`}
            >
              {trendDirection === "increase"
                ? "+"
                : ""}
              {previousPeriod
                ? formatPercent(occupancyChange)
                : NOT_AVAILABLE}
            </strong>

            <small>
              {previousPeriod
                ? `${formatPercent(occupancyChangePercent)} relative change`
                : "No comparison"}
            </small>
          </div>
        </article>

        {targetOccupancy !== null && (
          <article className="occupancy-summary-card">
            <div className="occupancy-summary-icon">
              <Target size={20} />
            </div>

            <div>
              <span>Target occupancy</span>

              <strong>
                {formatPercent(
                  targetOccupancy,
                )}
              </strong>

              <small>
                {targetDifference >= 0
                  ? `${formatPercent(
                      targetDifference,
                    )} above target`
                  : `${formatPercent(
                      Math.abs(
                        targetDifference,
                      ),
                    )} below target`}
              </small>
            </div>
          </article>
        )}
      </div>

      <div className="occupancy-insight-card">
        <div>
          <span>Occupancy insight</span>

          <h3>
            {targetOccupancy === null
              ? previousPeriod
                ? trendHeadline(trendDirection)
                : "No comparison available."
              : currentOccupancy >= targetOccupancy
                ? "Occupancy is above target."
                : "Occupancy is below target."}
          </h3>

          <p>
            {!previousPeriod
              ? "The previous period could not be loaded."
              : trendDirection === "increase"
              ? `Occupancy improved by ${formatPercent(
                  Math.abs(
                    occupancyChange,
                  ),
                )} compared with ${
                  previousPeriod?.label ??
                  "the previous period"
                }.`
              : trendDirection ===
                  "decrease"
                ? `Occupancy declined by ${formatPercent(
                    Math.abs(
                      occupancyChange,
                    ),
                  )} compared with ${
                    previousPeriod?.label ??
                    "the previous period"
                  }.`
                : "Occupancy remained stable compared with the previous period."}
          </p>
        </div>

        {targetOccupancy !== null && targetOccupancy > 0 && (
          <div className="occupancy-progress-area">
            <div className="occupancy-progress-header">
              <span>Progress to target</span>

              <strong>
                {formatPercent(
                  Math.min(
                    (currentOccupancy /
                      targetOccupancy) *
                      100,
                    100,
                  ),
                )}
              </strong>
            </div>

            <div className="occupancy-progress-track">
              <div
                className="occupancy-progress-fill"
                style={{
                  width: `${Math.min(
                    (currentOccupancy /
                      targetOccupancy) *
                      100,
                    100,
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}