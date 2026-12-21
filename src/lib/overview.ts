import type {
  AnalyticsData,
  DailyRevenuePoint,
  MonthlyRevenue,
} from "../context/AnalyticsContext";
import { TOTAL_ROOMS } from "../config";
import {
  daysInclusive,
  formatDayMonth,
  formatRangeSpoken,
  formatShortDate,
  parseYmd,
  type YMD,
} from "./dates";
import { formatNaira } from "./format";
import { getSpaRevenue } from "./spa";

/*
 * Turns the analytics response into exactly what the new Overview shows.
 * Everything here is computed from API fields; nothing is invented. When a
 * field is missing the matching value is null / empty and the component
 * hides that part instead of showing a made-up number.
 */

export type SeriesKey = "total" | "lodging" | "food";

export type DayPoint = {
  /** YYYY-MM-DD */
  date: string;
  ymd: YMD;
  /** "Dec 12" */
  label: string;
  total: number;
  lodging: number;
  kitchen: number;
  bar: number;
  /** kitchen + bar */
  food: number;
  /** percent 0-100 */
  occupancy: number;
  averageRate: number;
  roomNights: number;
  fullHouse: boolean;
};

export type LatestRecord = {
  /** Unique key: date + department. */
  key: string;
  department: "lodging" | "kitchen" | "bar";
  description: string;
  /** "Dec 20" */
  dateLabel: string;
  amount: number;
};

export type RankedRow = {
  name: string;
  value: number;
  /** Small text under the name, e.g. "12 nights". */
  meta?: string;
};

export type OverviewModel = {
  period: { start: YMD; end: YMD; days: number } | null;

  total: number;
  lodging: number;
  kitchen: number;
  bar: number;
  /** kitchen + bar */
  food: number;
  spa: number;
  showSpa: boolean;

  occupancy: number;
  averageRate: number;
  revPar: number;
  nightsBooked: number;
  nightsAvailable: number;
  nightsVacant: number;
  /** nightsBooked / nightsAvailable x 100 (0 when the period is unknown). */
  nightsPercent: number;
  /** nightsBooked / days, never above the number of rooms. */
  averageRooms: number;
  /** The day with the most room-nights (null when none is above 0). */
  fullestNight: { rooms: number; ymd: YMD } | null;

  /** One entry per day, or null when the API did not send dailyRevenue. */
  daily: DayPoint[] | null;
  /** Used for the chart only when `daily` is null. */
  monthly: Array<{ label: string; value: number }>;
  bestDay: DayPoint | null;

  roomTypes: RankedRow[];
  kitchenFavourites: RankedRow[];
  barBestSellers: RankedRow[];

  /**
   * Up to 5 rows from the 3 most recent days that had revenue. Empty when
   * the API did not send dailyRevenue (the card is then hidden).
   */
  latestRecords: LatestRecord[];

  /** Share of food & drink, 0-100. Both 0 when there are no sales. */
  barShare: number;
  kitchenShare: number;

  /** True when nothing at all was recorded for the period. */
  isEmpty: boolean;
};

function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function toDayPoint(point: DailyRevenuePoint): DayPoint | null {
  const ymd = parseYmd(point.date);

  if (!ymd) {
    return null;
  }

  const kitchen = num(point.kitchenRevenue);
  const bar = num(point.barRevenue);
  const occupancy = num(point.occupancyRate);

  return {
    date: point.date.slice(0, 10),
    ymd,
    label: formatShortDate(ymd),
    total: num(point.totalRevenue),
    lodging: num(point.lodgingRevenue),
    kitchen,
    bar,
    food: kitchen + bar,
    occupancy,
    averageRate: num(point.averageDailyRate),
    roomNights: num(point.roomNights),
    fullHouse: occupancy >= 99.995,
  };
}

function bestDayOf(daily: DayPoint[] | null): DayPoint | null {
  if (!daily) {
    return null;
  }

  let best: DayPoint | null = null;

  for (const day of daily) {
    if (day.total > 0 && (!best || day.total > best.total)) {
      best = day;
    }
  }

  return best;
}

const LATEST_DAYS = 3;
const LATEST_ROWS = 5;

/**
 * The most recent days with any revenue (newest first), one row per
 * department that has a value above 0: Lodging, Kitchen, Bar. Built only
 * from the daily series; nothing else is invented.
 */
function latestRecordsOf(daily: DayPoint[] | null): LatestRecord[] {
  if (!daily) {
    return [];
  }

  const recentDays = [...daily]
    .reverse()
    .filter((day) => day.lodging > 0 || day.kitchen > 0 || day.bar > 0)
    .slice(0, LATEST_DAYS);

  const rows: LatestRecord[] = [];

  for (const day of recentDays) {
    if (day.lodging > 0) {
      rows.push({
        key: `${day.date}-lodging`,
        department: "lodging",
        description:
          day.roomNights > 0
            ? `${day.roomNights} ${day.roomNights === 1 ? "room-night" : "room-nights"}`
            : "Lodging",
        dateLabel: day.label,
        amount: day.lodging,
      });
    }

    if (day.kitchen > 0) {
      rows.push({
        key: `${day.date}-kitchen`,
        department: "kitchen",
        description: "Kitchen sales",
        dateLabel: day.label,
        amount: day.kitchen,
      });
    }

    if (day.bar > 0) {
      rows.push({
        key: `${day.date}-bar`,
        department: "bar",
        description: "Bar sales",
        dateLabel: day.label,
        amount: day.bar,
      });
    }
  }

  return rows.slice(0, LATEST_ROWS);
}

/**
 * The latest day in the daily series with any revenue above 0, as "Dec 20".
 * Null when the series is missing or has no revenue.
 */
export function latestRecordDate(
  daily: DailyRevenuePoint[] | null | undefined,
): string | null {
  if (!Array.isArray(daily)) {
    return null;
  }

  let latest: DayPoint | null = null;

  for (const point of daily) {
    const day = toDayPoint(point);

    if (
      day &&
      (day.total > 0 || day.lodging > 0 || day.kitchen > 0 || day.bar > 0) &&
      (!latest || day.date > latest.date)
    ) {
      latest = day;
    }
  }

  return latest ? latest.label : null;
}

export function buildOverviewModel(
  data: AnalyticsData | null | undefined,
  monthlyRevenue: MonthlyRevenue[] = [],
  fallbackPeriod?: { start: string; end: string } | null,
): OverviewModel | null {
  if (!data) {
    return null;
  }

  /*
   * The period we asked for is the one source of truth for the day count
   * (it is also what the date pill and every other page use). The period
   * echoed back inside the API response is only a fallback.
   */
  const start = parseYmd(fallbackPeriod?.start ?? data.period?.start);
  const end = parseYmd(fallbackPeriod?.end ?? data.period?.end);

  const period =
    start && end
      ? { start, end, days: daysInclusive(start, end) }
      : null;

  const lodging = num(data.lodgingRevenue);

  const kitchen = num(
    data.kitchenRevenue ?? data.kitchenAnalytics?.totalRevenue,
  );

  const bar = num(data.barRevenue ?? data.barAnalytics?.totalRevenue);

  const spa = getSpaRevenue(data);

  const total =
    data.totalRevenue !== undefined
      ? num(data.totalRevenue)
      : lodging + kitchen + bar + spa;

  const food = kitchen + bar;

  const nightsBooked = num(data.totalRoomNights);

  const nightsAvailable = period ? period.days * TOTAL_ROOMS : 0;

  const nightsVacant = Math.max(0, nightsAvailable - nightsBooked);

  const nightsPercent =
    nightsAvailable > 0 ? (nightsBooked / nightsAvailable) * 100 : 0;

  const averageRooms =
    period && period.days > 0
      ? Math.min(TOTAL_ROOMS, nightsBooked / period.days)
      : 0;

  const rawDaily = Array.isArray(data.dailyRevenue)
    ? data.dailyRevenue
    : null;

  const parsedDaily = rawDaily
    ? rawDaily
        .map(toDayPoint)
        .filter((day): day is DayPoint => day !== null)
        .sort((a, b) => a.date.localeCompare(b.date))
    : null;

  const daily = parsedDaily && parsedDaily.length > 0 ? parsedDaily : null;

  let fullestNight: OverviewModel["fullestNight"] = null;

  for (const day of daily ?? []) {
    if (
      day.roomNights > 0 &&
      (!fullestNight || day.roomNights > fullestNight.rooms)
    ) {
      fullestNight = { rooms: day.roomNights, ymd: day.ymd };
    }
  }

  const roomTypes = (data.roomStats ?? [])
    .map((room) => ({
      name: room.roomType,
      value: num(room.monthlyRevenue),
      nights: num(room.monthlyRoomNights),
    }))
    .filter((room) => room.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map<RankedRow>((room) => ({
      name: room.name,
      value: room.value,
      meta: `${room.nights} ${room.nights === 1 ? "night" : "nights"}`,
    }));

  const kitchenFavourites = (
    data.kitchenAnalytics?.topRevenueItems ?? []
  )
    .map<RankedRow>((item) => ({
      name: item.menuItem,
      value: num(item.revenue),
    }))
    .filter((item) => item.value > 0)
    .slice(0, 4);

  const barBestSellers = (data.barAnalytics?.topRevenueDrinks ?? [])
    .map<RankedRow>((drink) => ({
      name: drink.drinkName,
      value: num(drink.revenue),
    }))
    .filter((drink) => drink.value > 0)
    .slice(0, 4);

  const barShare = food > 0 ? (bar / food) * 100 : 0;
  const kitchenShare = food > 0 ? (kitchen / food) * 100 : 0;

  const isEmpty =
    total <= 0 &&
    lodging <= 0 &&
    food <= 0 &&
    spa <= 0 &&
    nightsBooked <= 0;

  return {
    period,
    total,
    lodging,
    kitchen,
    bar,
    food,
    spa,
    showSpa: spa !== 0,
    occupancy: num(data.occupancyRate),
    averageRate: num(data.averageDailyRate),
    revPar: num(data.revPAR),
    nightsBooked,
    nightsAvailable,
    nightsVacant,
    nightsPercent,
    averageRooms,
    fullestNight,
    daily,
    monthly: monthlyRevenue.map((item) => ({
      label: item.month,
      value: num(item.revenue),
    })),
    bestDay: bestDayOf(daily),
    roomTypes,
    kitchenFavourites,
    barBestSellers,
    latestRecords: latestRecordsOf(daily),
    barShare,
    kitchenShare,
    isEmpty,
  };
}

/** Value of one day for the chosen chart tab. */
export function seriesValue(day: DayPoint, series: SeriesKey): number {
  switch (series) {
    case "lodging":
      return day.lodging;
    case "food":
      return day.food;
    default:
      return day.total;
  }
}

export const SERIES_LABEL: Record<SeriesKey, string> = {
  total: "Total",
  lodging: "Lodging",
  food: "Food & drink",
};

/** 362400 -> "₦362K", 1250000 -> "₦1.3M", 0 -> "₦0" */
export function formatAxisNaira(value: number): string {
  const abs = Math.abs(value);

  if (abs >= 1_000_000) {
    const millions = value / 1_000_000;
    return `₦${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }

  if (abs >= 1_000) {
    return `₦${Math.round(value / 1_000)}K`;
  }

  return `₦${Math.round(value)}`;
}

/**
 * Spoken summary of the chart for screen readers, for example:
 * "Daily revenue, 1 to 19 December, peak ₦362,400 on 12 December".
 */
export function describeChart(
  points: Array<{ day: DayPoint; value: number }>,
  seriesLabel: string,
  period: OverviewModel["period"],
): string {
  const label = `Daily ${seriesLabel === "Total" ? "revenue" : `${seriesLabel.toLowerCase()} revenue`}`;

  const range = period
    ? `, ${formatRangeSpoken(period.start, period.end)}`
    : "";

  let peak: { day: DayPoint; value: number } | null = null;

  for (const point of points) {
    if (point.value > 0 && (!peak || point.value > peak.value)) {
      peak = point;
    }
  }

  return peak
    ? `${label}${range}, peak ${formatNaira(peak.value)} on ${formatDayMonth(peak.day.ymd)}`
    : `${label}${range}, no revenue recorded`;
}
