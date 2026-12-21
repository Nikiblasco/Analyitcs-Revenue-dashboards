import type { CSSProperties } from "react";

import type { Breakpoint } from "../../hooks/useBreakpoint";

function Block({ className }: { className: string }) {
  return <span className={`skeleton ${className}`} />;
}

/** Same card shapes as the real Overview, shown on the first load only. */
export default function OverviewSkeleton({
  breakpoint,
}: {
  breakpoint: Breakpoint;
}) {
  const isDesktop = breakpoint === "desktop";

  return (
    <div
      className="ov-grid"
      role="status"
      aria-busy="true"
      aria-label="Loading your numbers"
    >
      <div className="ov-card area-rev">
        <Block className="sk-label" />
        <Block className="sk-big" />
        <Block className="sk-line" />
        <Block className="sk-chart" />
      </div>

      {isDesktop ? (
        <div className="area-side">
          <div className="ov-card sk-donut-card">
            <Block className="sk-label" />
            <Block className="sk-donut" />
          </div>

          <div className="ov-card">
            <Block className="sk-label" />
            <Block className="sk-big sk-big--small" />
            <Block className="sk-line" />
          </div>
        </div>
      ) : (
        <>
          <div className="stat-tiles area-stats">
            {[0, 1, 2, 3].map((n) => (
              <div
                className="ov-card"
                key={n}
                style={{ "--i": n } as CSSProperties}
              >
                <Block className="sk-label" />
                <Block className="sk-big sk-big--small" />
                <Block className="sk-line" />
              </div>
            ))}
          </div>

          <div className="ov-card area-donut">
            <Block className="sk-label" />
            <Block className="sk-donut" />
          </div>
        </>
      )}

      {[0, 1, 2].map((n) => (
        <div className="ov-card" key={n}>
          <Block className="sk-label" />
          <Block className="sk-bar" />
          <Block className="sk-bar" />
          <Block className="sk-bar" />
        </div>
      ))}
    </div>
  );
}
