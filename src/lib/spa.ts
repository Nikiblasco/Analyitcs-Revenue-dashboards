import type { AnalyticsData } from "../context/AnalyticsContext";

/** Spa revenue of one analytics period (0 when missing or invalid). */
export function getSpaRevenue(
  data: AnalyticsData | null | undefined,
): number {
  const amount = Number(
    data?.revenueSources?.spa ?? data?.spaRevenue ?? 0,
  );

  return Number.isFinite(amount) ? amount : 0;
}

/**
 * Spa is not connected to the server yet, so its revenue is always 0.
 * Spa content is shown only when any of the given periods (normally the
 * current and the comparison period) has spa revenue, so it comes back
 * automatically once real spa sales exist.
 */
export function hasSpaData(
  ...periods: Array<AnalyticsData | null | undefined>
): boolean {
  return periods.some((data) => getSpaRevenue(data) !== 0);
}
