import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { ANALYTICS_API_URL } from "../config";
import { getLagosToday } from "../lib/greeting";
import { useAuth } from "./AuthContext";

/** Thrown when the API rejects the token (HTTP 401). */
class UnauthorizedError extends Error {}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export type RevenueSources = {
  lodging?: number;
  kitchen?: number;
  bar?: number;
  spa?: number;
  total?: number;
};

export type RoomStat = {
  roomType: string;
  roomCount: number;
  nightlyRate: number;

  monthlyBookings: number;
  yearlyBookings: number;

  monthlyRevenue: number;
  yearlyRevenue: number;

  monthlyRoomNights: number;
  yearlyRoomNights: number;

  monthlyOccupancyRate: number;
  yearlyOccupancyRate: number;
};

export type MostBookedRoomSummary = {
  roomType: string;
  monthlyBookings: number;
  yearlyBookings: number;
};

export type HighestRevenueRoomSummary = {
  roomType: string;
  monthlyRevenue: number;
  yearlyRevenue: number;
};

export type HighestOccupancyRoomSummary = {
  roomType: string;
  monthlyOccupancyRate: number;
  yearlyOccupancyRate: number;
};

export type LeastBookedRoomSummary = {
  roomType: string;
  monthlyBookings: number;
  yearlyBookings: number;
};

export type RoomStatsSummary = {
  mostBookedRoom: MostBookedRoomSummary | null;

  highestRevenueRoom:
    | HighestRevenueRoomSummary
    | null;

  highestOccupancyRoom:
    | HighestOccupancyRoomSummary
    | null;

  leastBookedRoom:
    | LeastBookedRoomSummary
    | null;
};

export type KitchenMenuItemStat = {
  menuItem: string;

  quantitySold: number;
  totalSales: number;
  revenue: number;

  averageRevenuePerItem: number;
  averageSaleValue: number;

  revenueShare: number;

  revenueRank: number | null;
  quantityRank: number | null;
};

export type KitchenDailyPerformance = {
  date: string;

  revenue: number;
  totalSales: number;
  itemsSold: number;
};

export type KitchenAnalytics = {
  totalRevenue: number;
  totalSales: number;
  totalItemsSold: number;
  averageSaleValue: number;

  /*
   * Every unique Kitchen description.
   * Used by the menu-item search.
   */
  menuItemStats: KitchenMenuItemStat[];

  /*
   * Top 10 rankings.
   */
  topSellingItems: KitchenMenuItemStat[];
  topRevenueItems: KitchenMenuItemStat[];

  /*
   * Daily Kitchen performance.
   */
  dailyPerformance: KitchenDailyPerformance[];

  /*
   * Performance leaders.
   */
  highestRevenueItem: KitchenMenuItemStat | null;
  mostSoldItem: KitchenMenuItemStat | null;

  highestRevenueDay:
    KitchenDailyPerformance | null;

  busiestSalesDay:
    KitchenDailyPerformance | null;

  /*
   * Number of unique descriptions
   * recorded during this period.
   */
  totalUniqueMenuItems: number;
};

export type BarDrinkStat = {
  drinkName: string;
  quantitySold: number;
  totalSales: number;
  revenue: number;
  averageRevenuePerDrink: number;
  averageSaleValue: number;
  revenueShare: number;
};

export type BarDailyPerformance = {
  date: string;
  revenue: number;
  totalSales: number;
  drinksSold: number;
};

export type BarAnalytics = {
  totalRevenue: number;
  totalSales: number;
  totalDrinksSold: number;
  averageSaleValue: number;
  averageRevenuePerDrink: number;

  drinkStats: BarDrinkStat[];
  topSellingDrinks: BarDrinkStat[];
  topRevenueDrinks: BarDrinkStat[];

  dailyPerformance: BarDailyPerformance[];

  highestRevenueDrink: BarDrinkStat | null;
  mostSoldDrink: BarDrinkStat | null;

  highestRevenueDay: BarDailyPerformance | null;
  busiestSalesDay: BarDailyPerformance | null;
};

/**
 * One entry per calendar day of the period (empty days included).
 * Optional: older API versions do not send it.
 */
export type DailyRevenuePoint = {
  /** YYYY-MM-DD */
  date: string;
  lodgingRevenue: number;
  kitchenRevenue: number;
  barRevenue: number;
  totalRevenue: number;
  roomNights: number;
  /** percent, 0-100 */
  occupancyRate: number;
  averageDailyRate: number;
};

export type AnalyticsData = {
  period?: {
    start: string;
    end: string;
  };

  totalRevenue?: number;
  totalBookings?: number;
  uniqueGuests?: number;
  totalRoomNights?: number;

  occupancyRate?: number;
  averageDailyRate?: number;
  revPAR?: number;

  lodgingRevenue?: number;
  kitchenRevenue?: number;
  barRevenue?: number;
  spaRevenue?: number;

  revenueSources?: RevenueSources;

  kitchenAnalytics?: KitchenAnalytics;
  barAnalytics?: BarAnalytics;

  roomStats?: RoomStat[];
  roomStatsSummary?: RoomStatsSummary;

  dailyRevenue?: DailyRevenuePoint[];
};

export type AnalyticsPeriod = {
  label: string;
  start: string;
  end: string;
  data: AnalyticsData;
};

export type MonthlyRevenue = {
  month: string;
  revenue: number;
};

export type MonthlyDepartmentRevenue = {
  month: string;
  revenue: number;
};

type AnalyticsContextValue = {
  currentPeriod: AnalyticsPeriod | null;
  previousPeriod: AnalyticsPeriod | null;
  olderPeriod: AnalyticsPeriod | null;

  reportPeriods: AnalyticsPeriod[];

  monthlyRevenue: MonthlyRevenue[];

  monthlyLodgingRevenue:
    MonthlyDepartmentRevenue[];

  /**
   * True only for the FIRST load (nothing on screen yet), including a retry
   * after a failed first load. Later background refreshes never set it, so
   * loaders and skeletons do not flash every 60 seconds.
   */
  isLoading: boolean;
  /** True while any request round is in flight (first load or refresh). */
  isRefreshing: boolean;
  /**
   * Message of a failed load that left nothing to show. A failed background
   * refresh never sets it: the old numbers stay on screen.
   */
  error: string;
  /** Time (ms since 1970) of the last fully successful load, or null. */
  lastUpdated: number | null;
  /** True when the latest background refresh failed (old numbers kept). */
  refreshFailed: boolean;

  refreshAnalytics: () => void;
};

type AnalyticsProviderProps = {
  children: ReactNode;
};

type DateRange = {
  start: string;
  end: string;
};

const AnalyticsContext =
  createContext<AnalyticsContextValue | null>(
    null,
  );

function formatDate(date: Date): string {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, "0");

  const day = String(
    date.getDate(),
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDaysInMonth(
  year: number,
  monthIndex: number,
): number {
  return new Date(
    year,
    monthIndex + 1,
    0,
  ).getDate();
}

/**
 * Returns a full calendar-month range.
 *
 * Example:
 * July 2026 -> July 1 to July 31
 */
function getFullMonthRange(
  year: number,
  monthIndex: number,
): DateRange {
  const startDate = new Date(
    year,
    monthIndex,
    1,
  );

  const endDate = new Date(
    year,
    monthIndex + 1,
    0,
  );

  return {
    start: formatDate(startDate),
    end: formatDate(endDate),
  };
}

/**
 * Returns a month-to-date range using the supplied
 * comparison day.
 *
 * Example when comparisonDay is 6:
 *
 * August -> August 1 to August 6
 * July   -> July 1 to July 6
 * June   -> June 1 to June 6
 *
 * The day is automatically clamped for shorter months.
 */
function getMonthToDateRange(
  year: number,
  monthIndex: number,
  comparisonDay: number,
): DateRange {
  const lastDayOfMonth = getDaysInMonth(
    year,
    monthIndex,
  );

  const safeEndDay = Math.min(
    Math.max(comparisonDay, 1),
    lastDayOfMonth,
  );

  const startDate = new Date(
    year,
    monthIndex,
    1,
  );

  const endDate = new Date(
    year,
    monthIndex,
    safeEndDay,
  );

  return {
    start: formatDate(startDate),
    end: formatDate(endDate),
  };
}

function getShiftedMonth(
  baseDate: Date,
  monthOffset: number,
) {
  const shiftedDate = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth() + monthOffset,
    1,
  );

  return {
    year: shiftedDate.getFullYear(),
    monthIndex: shiftedDate.getMonth(),
  };
}

function getPeriodLabel(
  year: number,
  monthIndex: number,
  startDay: number,
  endDay: number,
): string {
  const monthAndYear =
    new Intl.DateTimeFormat("en-US", {
      month: "long",
      year: "numeric",
    }).format(
      new Date(year, monthIndex, 1),
    );

  if (startDay === 1) {
    return `${monthAndYear}, days 1–${endDay}`;
  }

  return `${monthAndYear}, days ${startDay}–${endDay}`;
}

function getMonthLabel(
  year: number,
  monthIndex: number,
): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(
    new Date(year, monthIndex, 1),
  );
}

function getDayFromDateString(
  dateString: string,
): number {
  const parts = dateString.split("-");

  const day = Number(parts[2]);

  return Number.isFinite(day)
    ? day
    : 1;
}

function getTotalRevenue(
  data: AnalyticsData,
): number {
  const directTotal =
    data.revenueSources?.total ??
    data.totalRevenue;

  if (typeof directTotal === "number") {
    return directTotal;
  }

  return (
    (data.revenueSources?.lodging ??
      data.lodgingRevenue ??
      0) +
    (data.revenueSources?.kitchen ??
      data.kitchenRevenue ??
      0) +
    (data.revenueSources?.bar ??
      data.barRevenue ??
      0) +
    (data.revenueSources?.spa ??
      data.spaRevenue ??
      0)
  );
}

function getLodgingRevenue(
  data: AnalyticsData,
): number {
  return (
    data.revenueSources?.lodging ??
    data.lodgingRevenue ??
    0
  );
}

async function fetchAnalytics(
  start: string,
  end: string,
  token: string,
  signal?: AbortSignal,
): Promise<AnalyticsData> {
  const url = new URL(ANALYTICS_API_URL);

  url.searchParams.set("start", start);
  url.searchParams.set("end", end);

  const response = await fetch(
    url.toString(),
    {
      signal,
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (response.status === 401) {
    throw new UnauthorizedError(
      "Session expired.",
    );
  }

  if (!response.ok) {
    throw new Error(
      `Analytics request failed with status ${response.status}.`,
    );
  }

  return (
    await response.json()
  ) as AnalyticsData;
}

async function fetchAnalyticsRange(
  range: DateRange,
  label: string,
  token: string,
  signal?: AbortSignal,
): Promise<AnalyticsPeriod> {
  const data = await fetchAnalytics(
    range.start,
    range.end,
    token,
    signal,
  );

  return {
    label,
    start: range.start,
    end: range.end,
    data,
  };
}

async function fetchFullMonthPeriod(
  year: number,
  monthIndex: number,
  token: string,
  signal?: AbortSignal,
): Promise<AnalyticsPeriod> {
  const range = getFullMonthRange(
    year,
    monthIndex,
  );

  return fetchAnalyticsRange(
    range,
    getMonthLabel(year, monthIndex),
    token,
    signal,
  );
}

async function fetchComparablePeriod(
  year: number,
  monthIndex: number,
  comparisonDay: number,
  token: string,
  signal?: AbortSignal,
): Promise<AnalyticsPeriod> {
  const range = getMonthToDateRange(
    year,
    monthIndex,
    comparisonDay,
  );

  const endDay = getDayFromDateString(
    range.end,
  );

  const label = getPeriodLabel(
    year,
    monthIndex,
    1,
    endDay,
  );

  return fetchAnalyticsRange(
    range,
    label,
    token,
    signal,
  );
}

export function AnalyticsProvider({
  children,
}: AnalyticsProviderProps) {
  const { token, expireSession } = useAuth();

  const [
    currentPeriod,
    setCurrentPeriod,
  ] =
    useState<AnalyticsPeriod | null>(
      null,
    );

  const [
    previousPeriod,
    setPreviousPeriod,
  ] =
    useState<AnalyticsPeriod | null>(
      null,
    );

  const [
    olderPeriod,
    setOlderPeriod,
  ] =
    useState<AnalyticsPeriod | null>(
      null,
    );

    const [
  reportPeriods,
  setReportPeriods,
] = useState<AnalyticsPeriod[]>([]);

  const [
    monthlyRevenue,
    setMonthlyRevenue,
  ] =
    useState<MonthlyRevenue[]>([]);

  const [
    monthlyLodgingRevenue,
    setMonthlyLodgingRevenue,
  ] = useState<
    MonthlyDepartmentRevenue[]
  >([]);

  const [
    isLoading,
    setIsLoading,
  ] = useState(true);

  const [isRefreshing, setIsRefreshing] =
    useState(false);

  const [lastUpdated, setLastUpdated] =
    useState<number | null>(null);

  const [refreshFailed, setRefreshFailed] =
    useState(false);

  /*
   * True once one full load has succeeded. Decides whether a refresh is a
   * "first load" (loader, blocking error) or a background refresh (keep the
   * numbers on screen, no loader, no blocking error).
   */
  const hasLoadedRef = useRef(false);

  const [error, setError] =
    useState("");

  const [
    refreshKey,
    setRefreshKey,
  ] = useState(0);

  const refreshAnalytics =
    useCallback(() => {
      setRefreshKey(
        (current) => current + 1,
      );
    }, []);

  useEffect(() => {
    const controller =
      new AbortController();

    async function loadAnalytics() {
      if (!token) {
        return;
      }

      const isFirstLoad = !hasLoadedRef.current;

      setIsRefreshing(true);

      if (isFirstLoad) {
        setIsLoading(true);
        setError("");
      }

      try {
        /*
         * "Today" is the Africa/Lagos calendar date, not the device
         * clock, so the month-to-date range is the same everywhere.
         * Built as a local Date at midnight so the existing month
         * arithmetic below keeps working unchanged.
         */
        const lagosToday = getLagosToday();

        const today = new Date(
          lagosToday.year,
          lagosToday.month - 1,
          lagosToday.day,
        );

        const currentYear =
          today.getFullYear();

        const currentMonthIndex =
          today.getMonth();

        const currentDay =
          today.getDate();

        const currentMonth =
          getShiftedMonth(today, 0);

        const previousMonth =
          getShiftedMonth(today, -1);

        const olderMonth =
          getShiftedMonth(today, -2);

        /*
         * Executive comparisons use equal
         * month-to-date periods.
         *
         * Example on August 6:
         *
         * Current:  August 1–6
         * Previous: July 1–6
         * Older:    June 1–6
         */
        const [
          requestedCurrentPeriod,
          requestedPreviousPeriod,
          requestedOlderPeriod,
        ] = await Promise.all([
          fetchComparablePeriod(
            currentMonth.year,
            currentMonth.monthIndex,
            currentDay,
            token,
            controller.signal,
          ),

          fetchComparablePeriod(
            previousMonth.year,
            previousMonth.monthIndex,
            currentDay,
            token,
            controller.signal,
          ),

          fetchComparablePeriod(
            olderMonth.year,
            olderMonth.monthIndex,
            currentDay,
            token,
            controller.signal,
          ),
        ]);

        if (controller.signal.aborted) {
          return;
        }
        
/*
 * Reports dropdown:
 * Current month first, then previous
 * completed months back to January.
 */
        /*
         * Always keep the actual current month
         * as the current period.
         *
         * Do not replace an empty current month
         * with the previous month because zero
         * activity is still valid live data.
         *
         * First load: show these three right away.
         * Later refreshes: commit them together with the
         * yearly data below, so a refresh that fails
         * half-way never leaves mixed old and new numbers.
         */
        const commitComparisons = () => {
          setCurrentPeriod(
            requestedCurrentPeriod,
          );

          setPreviousPeriod(
            requestedPreviousPeriod,
          );

          setOlderPeriod(
            requestedOlderPeriod,
          );
        };

        if (isFirstLoad) {
          commitComparisons();
        }

        /*
         * Build the yearly chart.
         *
         * Past months use full-month totals.
         * The current month uses month-to-date.
         * Future months remain at zero and are
         * not requested from the API.
         */
        const completedMonthIndexes =
          Array.from(
            {
              length:
                currentMonthIndex + 1,
            },
            (_, index) => index,
          );

        const availableYearlyPeriods =
          await Promise.all(
            completedMonthIndexes.map(
              async (monthIndex) => {
                if (
                  monthIndex ===
                  currentMonthIndex
                ) {
                  return fetchComparablePeriod(
                    currentYear,
                    monthIndex,
                    currentDay,
                    token,
                    controller.signal,
                  );
                }

                return fetchFullMonthPeriod(
                  currentYear,
                  monthIndex,
                  token,
                  controller.signal,
                );
              },
            ),
          );

        if (controller.signal.aborted) {
          return;
        }
        setReportPeriods(
  [...availableYearlyPeriods].reverse(),
);

        const periodByMonthIndex =
          new Map<
            number,
            AnalyticsPeriod
          >();

        availableYearlyPeriods.forEach(
          (period, index) => {
            const monthIndex =
              completedMonthIndexes[index];

            periodByMonthIndex.set(
              monthIndex,
              period,
            );
          },
        );

        const totalRevenueByMonth =
          MONTH_NAMES.map(
            (month, monthIndex) => {
              const period =
                periodByMonthIndex.get(
                  monthIndex,
                );

              return {
                month,
                revenue: period
                  ? getTotalRevenue(
                      period.data,
                    )
                  : 0,
              };
            },
          );

        const lodgingRevenueByMonth =
          MONTH_NAMES.map(
            (month, monthIndex) => {
              const period =
                periodByMonthIndex.get(
                  monthIndex,
                );

              return {
                month,
                revenue: period
                  ? getLodgingRevenue(
                      period.data,
                    )
                  : 0,
              };
            },
          );

        setMonthlyRevenue(
          totalRevenueByMonth,
        );

        setMonthlyLodgingRevenue(
          lodgingRevenueByMonth,
        );

        commitComparisons();

        hasLoadedRef.current = true;
        setError("");
        setRefreshFailed(false);
        setLastUpdated(Date.now());
      } catch (requestError) {
        if (
          requestError instanceof
            DOMException &&
          requestError.name ===
            "AbortError"
        ) {
          return;
        }

        if (
          requestError instanceof
          UnauthorizedError
        ) {
          controller.abort();
          expireSession();
          return;
        }

        console.error(
          "[AnalyticsContext] Unable to load analytics:",
          requestError,
        );

        if (hasLoadedRef.current) {
          // Background refresh failed: keep the numbers, flag it, retry
          // on the next tick.
          setRefreshFailed(true);
        } else {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load analytics.",
          );
        }
      } finally {
        if (
          !controller.signal.aborted
        ) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    void loadAnalytics();

    return () => {
      controller.abort();
    };
  }, [refreshKey, token, expireSession]);

  /*
   * Keeping the numbers fresh, without extra requests:
   * - every 60 seconds while the page is visible;
   * - paused while the page is hidden;
   * - one refresh as soon as the page is visible again;
   * - one refresh when the browser goes from offline to online.
   * Each refresh makes exactly the same requests as before.
   */
  useEffect(() => {
    let timer: number | undefined;

    const startTimer = () => {
      if (timer === undefined) {
        timer = window.setInterval(
          refreshAnalytics,
          60_000,
        );
      }
    };

    const stopTimer = () => {
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopTimer();
        return;
      }

      refreshAnalytics();
      stopTimer();
      startTimer();
    };

    const onOnline = () => {
      refreshAnalytics();
    };

    if (!document.hidden) {
      startTimer();
    }

    document.addEventListener(
      "visibilitychange",
      onVisibilityChange,
    );

    window.addEventListener("online", onOnline);

    return () => {
      stopTimer();

      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange,
      );

      window.removeEventListener(
        "online",
        onOnline,
      );
    };
  }, [refreshAnalytics]);

const value =
  useMemo<AnalyticsContextValue>(
    () => ({
      currentPeriod,
      previousPeriod,
      olderPeriod,
      reportPeriods,
      monthlyRevenue,
      monthlyLodgingRevenue,
      isLoading,
      isRefreshing,
      error,
      lastUpdated,
      refreshFailed,
      refreshAnalytics,
    }),
     [
  currentPeriod,
  previousPeriod,
  olderPeriod,
  reportPeriods,
  monthlyRevenue,
  monthlyLodgingRevenue,
  isLoading,
  isRefreshing,
  error,
  lastUpdated,
  refreshFailed,
  refreshAnalytics,
],
    );

  return (
    <AnalyticsContext.Provider
      value={value}
    >
      {children}
    </AnalyticsContext.Provider>
  );
}

export function useAnalytics() {
  const context =
    useContext(AnalyticsContext);

  if (!context) {
    throw new Error(
      "useAnalytics must be used inside AnalyticsProvider.",
    );
  }

  return context;
}