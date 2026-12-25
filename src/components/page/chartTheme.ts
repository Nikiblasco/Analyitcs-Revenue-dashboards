import type { CSSProperties } from "react";

/*
 * Shared Recharts look for Lodging, Bar, Kitchen and Reports.
 * Same style as the Overview chart: sage main series, terracotta second
 * series, dashed light grid, 11px axis labels, dark ink tooltip.
 *
 * The colours are the CSS variables of styles/tokens.css, so charts follow the
 * light / dark theme (and print) by themselves. rem for the text, so it
 * follows the text size.
 */

export const CHART_COLORS = {
  sage: "var(--sage)",
  terra: "var(--terra)",
  grid: "var(--card-border)",
  axis: "var(--muted-strong)",
  card: "var(--card)",
  cursor: "var(--sage-cursor)",
} as const;

export const axisTick = {
  fill: CHART_COLORS.axis,
  fontSize: "0.6875rem",
} as const;

export const gridProps = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: "3 5",
} as const;

const tooltipContentStyle: CSSProperties = {
  background: "var(--tip-bg)",
  border: "var(--tip-border)",
  borderRadius: 12,
  padding: "9px 13px",
  boxShadow: "var(--shadow-tip)",
};

/** Spread onto <Tooltip>: dark ink tooltip with cream text. */
export const inkTooltip = {
  contentStyle: tooltipContentStyle,
  labelStyle: {
    color: "var(--tip-muted)",
    fontSize: "0.75rem",
    marginBottom: 2,
  } satisfies CSSProperties,
  itemStyle: {
    color: "var(--tip-text)",
    fontSize: "0.875rem",
    fontWeight: 600,
  } satisfies CSSProperties,
  cursor: { stroke: CHART_COLORS.sage, strokeDasharray: "3 4" },
} as const;

export const activeDot = {
  r: 5,
  fill: CHART_COLORS.sage,
  stroke: CHART_COLORS.card,
  strokeWidth: 2,
} as const;

/*
 * Ranking donuts (Kitchen, Bar): top 6 segments in this order, then
 * "Other". The values are in styles/tokens.css.
 */
export const RANK_COLORS = [
  "var(--rank-1)",
  "var(--rank-2)",
  "var(--rank-3)",
  "var(--rank-4)",
  "var(--rank-5)",
  "var(--rank-6)",
] as const;

export const RANK_OTHER_COLOR = "var(--rank-other)";
