import type { CSSProperties } from "react";

/*
 * Shared Recharts look for Lodging, Bar, Kitchen and Reports.
 * Same style as the Overview chart: sage main series, terracotta second
 * series, dashed light grid, 11px axis labels, dark ink tooltip.
 *
 * Recharts needs plain colour strings (not CSS variables) in some places,
 * so the values from styles/tokens.css are repeated here.
 */

export const CHART_COLORS = {
  sage: "#4f7a58",
  terra: "#c9694a",
  grid: "#e4ddcc",
  axis: "#5b6252",
  ink: "#23291f",
  card: "#fbf9f4",
} as const;

export const axisTick = {
  fill: CHART_COLORS.axis,
  fontSize: 11,
} as const;

export const gridProps = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: "3 5",
} as const;

const tooltipContentStyle: CSSProperties = {
  background: CHART_COLORS.ink,
  border: "none",
  borderRadius: 12,
  padding: "9px 13px",
  boxShadow: "0 8px 20px rgba(35, 41, 31, 0.28)",
};

/** Spread onto <Tooltip>: dark ink tooltip with cream text. */
export const inkTooltip = {
  contentStyle: tooltipContentStyle,
  labelStyle: {
    color: "rgba(251, 249, 244, 0.82)",
    fontSize: 12,
    marginBottom: 2,
  } satisfies CSSProperties,
  itemStyle: {
    color: CHART_COLORS.card,
    fontSize: 14,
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
 * "Other". Each keeps at least 3:1 contrast with the cream cards.
 */
export const RANK_COLORS = [
  "#4f7a58",
  "#c9694a",
  "#b08a2e",
  "#2f6f73",
  "#8a5a83",
  "#6b7a8f",
] as const;

export const RANK_OTHER_COLOR = "#cfc7b0";
