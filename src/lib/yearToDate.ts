import type {
  AnalyticsData,
  AnalyticsPeriod,
} from "../context/AnalyticsContext";
import { formatMonthName, parseYmd } from "./dates";

/*
 * Revenue since 1 January, per department.
 *
 * The analytics context already loads one AnalyticsPeriod per month of the
 * year (reportPeriods: January ... the current month, the current month being
 * month-to-date). This file only adds those months up. It makes no request.
 *
 * A figure is null when the monthly data has no field for that department at
 * all, so a card can be skipped instead of showing an invented number.
 */

export type YtdDepartment = "total" | "lodging" | "kitchen" | "bar" | "food";

export type YtdFigure = {
  amount: number;
  /** First month of the year with revenue above 0, or null when none. */
  firstMonth: { year: number; month: number } | null;
};

export type YearToDate = {
  year: number;
  total: YtdFigure | null;
  lodging: YtdFigure | null;
  kitchen: YtdFigure | null;
  bar: YtdFigure | null;
  /** kitchen + bar, month by month. */
  food: YtdFigure | null;
};

type Pick = (data: AnalyticsData) => number | null;

function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/* The same field order the analytics context uses for its yearly chart. */
const PICKERS: Record<Exclude<YtdDepartment, "food">, Pick> = {
  lodging: (data) =>
    finite(data.revenueSources?.lodging) ?? finite(data.lodgingRevenue),

  kitchen: (data) =>
    finite(data.revenueSources?.kitchen) ??
    finite(data.kitchenRevenue) ??
    finite(data.kitchenAnalytics?.totalRevenue),

  bar: (data) =>
    finite(data.revenueSources?.bar) ??
    finite(data.barRevenue) ??
    finite(data.barAnalytics?.totalRevenue),

  total: (data) => {
    const direct =
      finite(data.revenueSources?.total) ?? finite(data.totalRevenue);

    if (direct !== null) {
      return direct;
    }

    const parts = [
      finite(data.revenueSources?.lodging) ?? finite(data.lodgingRevenue),
      finite(data.revenueSources?.kitchen) ?? finite(data.kitchenRevenue),
      finite(data.revenueSources?.bar) ?? finite(data.barRevenue),
      finite(data.revenueSources?.spa) ?? finite(data.spaRevenue),
    ];

    return parts.every((part) => part === null)
      ? null
      : parts.reduce<number>((sum, part) => sum + (part ?? 0), 0);
  },
};

const pickFood: Pick = (data) => {
  const kitchen = PICKERS.kitchen(data);
  const bar = PICKERS.bar(data);

  return kitchen === null && bar === null ? null : (kitchen ?? 0) + (bar ?? 0);
};

type MonthValue = { month: number; value: number };

function figureOf(months: MonthValue[], year: number): YtdFigure | null {
  if (months.length === 0) {
    return null;
  }

  const sorted = [...months].sort((a, b) => a.month - b.month);
  const first = sorted.find((item) => item.value > 0);

  return {
    amount: sorted.reduce((sum, item) => sum + item.value, 0),
    firstMonth: first ? { year, month: first.month } : null,
  };
}

/**
 * Adds up the monthly periods that fall in `year` (the Lagos year). A month
 * is counted once even if it appears twice. Returns null when there are no
 * monthly periods yet.
 */
export function buildYearToDate(
  periods: readonly AnalyticsPeriod[],
  year: number,
): YearToDate | null {
  const byMonth = new Map<number, AnalyticsData>();

  for (const period of periods) {
    const start = parseYmd(period.start);

    if (start && start.year === year && !byMonth.has(start.month)) {
      byMonth.set(start.month, period.data);
    }
  }

  if (byMonth.size === 0) {
    return null;
  }

  function build(pick: Pick): YtdFigure | null {
    const months: MonthValue[] = [];

    for (const [month, data] of byMonth) {
      const value = pick(data);

      if (value !== null) {
        months.push({ month, value });
      }
    }

    return figureOf(months, year);
  }

  return {
    year,
    total: build(PICKERS.total),
    lodging: build(PICKERS.lodging),
    kitchen: build(PICKERS.kitchen),
    bar: build(PICKERS.bar),
    food: build(pickFood),
  };
}

/** "Since 1 Jan 2026" */
export function sinceLabel(year: number): string {
  return `Since 1 Jan ${year}`;
}

/**
 * The honesty note under a figure. "First record: October 2026" when the
 * first month with revenue is not January; a plain "no revenue yet" line
 * when there is none; null when January already has revenue.
 */
export function yearToDateNote(
  figure: YtdFigure,
  year: number,
): string | null {
  if (!figure.firstMonth) {
    return `No revenue recorded yet in ${year}`;
  }

  if (figure.firstMonth.month === 1) {
    return null;
  }

  const name = formatMonthName({
    year: figure.firstMonth.year,
    month: figure.firstMonth.month,
    day: 1,
  });

  return `First record: ${name} ${figure.firstMonth.year}`;
}
