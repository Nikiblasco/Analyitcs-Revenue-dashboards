import type { AnalyticsPeriod } from "../context/AnalyticsContext";

/** Shown instead of a number the server has not given us. */
export const NOT_AVAILABLE = "Not available";

/**
 * Options of the reporting-period select. Until the months of the year have
 * loaded there is only the period on screen.
 */
export function periodOptions(
  months: readonly AnalyticsPeriod[],
  shown: AnalyticsPeriod | null | undefined,
): Array<{ value: string; label: string }> {
  const periods = months.length > 0 ? months : shown ? [shown] : [];

  return periods.map(({ start, label }) => ({ value: start, label }));
}
