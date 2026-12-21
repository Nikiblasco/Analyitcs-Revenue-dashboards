import {
  ArrowDownRight,
  ArrowUpRight,
  Gauge,
  Minus,
  Target,
} from "lucide-react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { formatPercent } from "../../lib/format";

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

  const occupancyChange =
    currentOccupancy - previousOccupancy;

  const occupancyChangePercent =
    previousOccupancy > 0
      ? (occupancyChange / previousOccupancy) *
        100
      : currentOccupancy > 0
        ? 100
        : 0;

  const trendDirection =
    getTrendDirection(occupancyChange);

  const targetOccupancy = 75;

  const targetDifference =
    currentOccupancy - targetOccupancy;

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
            Room utilization compared with the
            previous period and hotel target.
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

      <div className="occupancy-summary-grid">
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
              {formatPercent(
                previousOccupancy,
              )}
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
              {formatPercent(
                occupancyChange,
              )}
            </strong>

            <small>
              {formatPercent(
                occupancyChangePercent,
              )}{" "}
              relative change
            </small>
          </div>
        </article>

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
      </div>

      <div className="occupancy-insight-card">
        <div>
          <span>Occupancy insight</span>

          <h3>
            {currentOccupancy >=
            targetOccupancy
              ? "Occupancy is above target."
              : "Occupancy is below target."}
          </h3>

          <p>
            {trendDirection === "increase"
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
      </div>
    </section>
  );
}