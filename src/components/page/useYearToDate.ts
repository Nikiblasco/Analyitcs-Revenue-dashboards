import { useMemo } from "react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { getLagosToday } from "../../lib/greeting";
import { buildYearToDate, type YearToDate } from "../../lib/yearToDate";

/**
 * Revenue since 1 January of the current Lagos year, from the monthly
 * periods the analytics context already holds. No request is made here.
 * Null until those monthly periods have loaded.
 */
export function useYearToDate(): YearToDate | null {
  const { reportPeriods } = useAnalytics();

  const year = getLagosToday().year;

  return useMemo(
    () => buildYearToDate(reportPeriods, year),
    [reportPeriods, year],
  );
}
