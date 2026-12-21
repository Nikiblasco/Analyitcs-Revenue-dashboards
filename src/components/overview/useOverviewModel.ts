import { useMemo } from "react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { buildOverviewModel, type OverviewModel } from "../../lib/overview";

export type OverviewState = {
  model: OverviewModel | null;
  /** True only for the very first load (no data yet). */
  isInitialLoading: boolean;
  /** True when a request failed and there is nothing to show. */
  hasFailed: boolean;
  /** Set when a refresh failed but older data is still on screen. */
  staleError: string;
  error: string;
  retry: () => void;
};

/**
 * The context sets isLoading on every 60-second refresh, so the skeleton
 * is only for the first load (isLoading with no data yet).
 */
export function useOverviewModel(): OverviewState {
  const {
    currentPeriod,
    monthlyRevenue,
    isLoading,
    error,
    refreshAnalytics,
  } = useAnalytics();

  const model = useMemo(
    () =>
      buildOverviewModel(
        currentPeriod?.data,
        monthlyRevenue,
        currentPeriod,
      ),
    [currentPeriod, monthlyRevenue],
  );

  return {
    model,
    isInitialLoading: isLoading && !currentPeriod,
    hasFailed: Boolean(error) && !currentPeriod,
    staleError: currentPeriod ? error : "",
    error,
    retry: refreshAnalytics,
  };
}
