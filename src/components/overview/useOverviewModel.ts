import { useEffect, useMemo } from "react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { periodDayCount } from "../../lib/dates";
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

  /*
   * Development-only sanity checks (never shown to users, nothing in the
   * production build): the occupancy worked out from the day count must be
   * within 0.2 of the API's own occupancyRate, and the period the API echoes
   * back must be the one we asked for.
   */
  useEffect(() => {
    if (!import.meta.env.DEV || !model || !currentPeriod) {
      return;
    }

    if (model.nightsAvailable > 0) {
      const difference = Math.abs(model.nightsPercent - model.occupancy);

      if (difference > 0.2) {
        console.warn(
          `[overview] Occupancy from the day count (${model.nightsPercent.toFixed(1)}%) differs from the API occupancyRate (${model.occupancy.toFixed(1)}%) by ${difference.toFixed(1)} points. Days counted: ${model.period?.days}.`,
        );
      }
    }

    const echoed = currentPeriod.data.period;

    if (echoed) {
      const requestedDays = periodDayCount(
        currentPeriod.start,
        currentPeriod.end,
      );
      const echoedDays = periodDayCount(echoed.start, echoed.end);

      if (requestedDays !== echoedDays) {
        console.warn(
          `[overview] The API period (${echoed.start} to ${echoed.end}, ${echoedDays} days) differs from the requested period (${currentPeriod.start} to ${currentPeriod.end}, ${requestedDays} days). The requested period is used.`,
        );
      }
    }
  }, [model, currentPeriod]);

  return {
    model,
    isInitialLoading: isLoading && !currentPeriod,
    hasFailed: Boolean(error) && !currentPeriod,
    staleError: currentPeriod ? error : "",
    error,
    retry: refreshAnalytics,
  };
}
