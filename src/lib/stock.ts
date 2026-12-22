/*
 * Bar stock: types and pure functions (no React, no requests).
 *
 * The API speaks of "closing" and "avgDailySold14"; the screens say
 * "In stock" and "Sells about 3.5 a day". The wording lives here too, so the
 * Stock page and the Overview card always say the same thing.
 */
import {
  STOCK_LOW_DAYS,
  STOCK_STALE_DAYS,
  STOCK_VERY_STALE_DAYS,
  STOCK_WATCH_DAYS,
} from "../config";
import {
  daysBetween,
  formatDayShortMonth,
  parseYmd,
  type YMD,
} from "./dates";
import { formatNumber } from "./format";

/* ---------- API shapes ---------- */

export type StockDrink = {
  drinkName: string;
  /** In stock on the count date. */
  closing: number;
  /** Average sold per COUNTED day over the last 14 days. */
  avgDailySold14: number;

  /* Not sent by older servers. */
  opening?: number;
  received?: number;
  sold?: number;
  previousClosing?: number | null;
};

export type StockLatest = {
  /** YYYY-MM-DD of the newest count, null when there is none. */
  asOf: string | null;
  /** YYYY-MM-DD of the count before it. Not sent by older servers. */
  previousAsOf?: string | null;
  drinks: StockDrink[];
};

export type StockHistoryRow = {
  stockDate: string;
  drinkName: string;
  opening: number;
  received: number;
  sold: number;
  closing: number;
};

export type StockHistory = {
  start: string;
  end: string;
  asOf: string | null;
  rows: StockHistoryRow[];
};

/* ---------- Checking what the server sent ---------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isLatestDrink(value: unknown): value is StockDrink {
  return (
    isRecord(value) &&
    typeof value.drinkName === "string" &&
    isNumber(value.closing) &&
    isNumber(value.avgDailySold14)
  );
}

/** True when the body has every field the Stock page cannot do without. */
export function isStockLatest(value: unknown): value is StockLatest {
  return (
    isRecord(value) &&
    (value.asOf === null || typeof value.asOf === "string") &&
    Array.isArray(value.drinks) &&
    value.drinks.every(isLatestDrink)
  );
}

export function isStockHistory(value: unknown): value is StockHistory {
  return (
    isRecord(value) &&
    Array.isArray(value.rows) &&
    value.rows.every(
      (row) =>
        isRecord(row) &&
        typeof row.stockDate === "string" &&
        typeof row.drinkName === "string" &&
        isNumber(row.opening) &&
        isNumber(row.received) &&
        isNumber(row.sold) &&
        isNumber(row.closing),
    )
  );
}

/* ---------- Rules ---------- */

export type StockStatus = "out" | "low" | "watch" | "ok" | "idle";

/** Days the stock should last, or null when the drink is not selling. */
export function coverDays(
  drink: Pick<StockDrink, "closing" | "avgDailySold14">,
): number | null {
  return drink.avgDailySold14 > 0
    ? drink.closing / drink.avgDailySold14
    : null;
}

export function status(
  drink: Pick<StockDrink, "closing" | "avgDailySold14">,
): StockStatus {
  if (drink.closing <= 0) {
    return "out";
  }

  const days = coverDays(drink);

  if (days === null) {
    return "idle";
  }

  if (days < STOCK_LOW_DAYS) {
    return "low";
  }

  return days < STOCK_WATCH_DAYS ? "watch" : "ok";
}

/** Difference with the count before, or null when that count is unknown. */
export function change(
  drink: Pick<StockDrink, "closing" | "previousClosing">,
): number | null {
  return isNumber(drink.previousClosing)
    ? drink.closing - drink.previousClosing
    : null;
}

export type Staleness = {
  days: number;
  /** recent: exactly the days between "yesterday" and "stale". */
  level: "fresh" | "recent" | "stale" | "very-stale";
  text: string;
};

/** How old the newest count is, compared with today's date in Lagos. */
export function staleness(
  asOf: string | null,
  today: YMD,
): Staleness | null {
  const counted = parseYmd(asOf);

  if (!counted) {
    return null;
  }

  const days = Math.max(0, daysBetween(counted, today));

  if (days > STOCK_VERY_STALE_DAYS) {
    return {
      days,
      level: "very-stale",
      text: `Last counted ${days} days ago. Upload the latest bar stock sheet.`,
    };
  }

  if (days > STOCK_STALE_DAYS) {
    return {
      days,
      level: "stale",
      text: `Counted ${days} days ago, numbers may be out of date`,
    };
  }

  if (days > 1) {
    return { days, level: "recent", text: `Counted ${days} days ago` };
  }

  return { days, level: "fresh", text: "Up to date" };
}

/* ---------- Rows and ordering ---------- */

export type StockRow = StockDrink & {
  days: number | null;
  state: StockStatus;
  change: number | null;
};

export function buildRows(drinks: readonly StockDrink[]): StockRow[] {
  return drinks.map((drink) => ({
    ...drink,
    days: coverDays(drink),
    state: status(drink),
    change: change(drink),
  }));
}

/** Out, low or watch. */
export function needsAttention(row: StockRow): boolean {
  return row.state !== "ok" && row.state !== "idle";
}

export type StockSort = "attention" | "name" | "most" | "drop";

function byName(a: StockRow, b: StockRow): number {
  return a.drinkName.localeCompare(b.drinkName, "en", {
    sensitivity: "base",
    numeric: true,
  });
}

/** Out first (best sellers on top), then fewest days left, idle last. */
function byAttention(a: StockRow, b: StockRow): number {
  const group = (row: StockRow) =>
    row.state === "out" ? 0 : row.state === "idle" ? 2 : 1;

  const difference = group(a) - group(b);

  if (difference !== 0) {
    return difference;
  }

  if (a.state === "out") {
    return b.avgDailySold14 - a.avgDailySold14 || byName(a, b);
  }

  return (a.days ?? 0) - (b.days ?? 0) || byName(a, b);
}

/** Biggest fall first; drinks with no earlier count last. */
function byDrop(a: StockRow, b: StockRow): number {
  if (a.change === null || b.change === null) {
    return (
      Number(a.change === null) - Number(b.change === null) || byName(a, b)
    );
  }

  return a.change - b.change || byName(a, b);
}

const COMPARE: Record<
  StockSort,
  (a: StockRow, b: StockRow) => number
> = {
  attention: byAttention,
  name: byName,
  most: (a, b) => b.closing - a.closing || byName(a, b),
  drop: byDrop,
};

export function sortRows(
  rows: readonly StockRow[],
  sort: StockSort,
): StockRow[] {
  return [...rows].sort(COMPARE[sort]);
}

/**
 * The Overview card's rows: drinks that are low or on watch first (they are
 * still selling, fewest days left on top), then out-of-stock drinks A to Z
 * in the rows that remain. This differs from the Stock page on purpose, so a
 * long list of empty shelves cannot hide what is about to run out.
 */
export function overviewRows(
  rows: readonly StockRow[],
  limit: number,
): StockRow[] {
  const running = rows.filter(
    (row) => row.state === "low" || row.state === "watch",
  );
  const out = rows.filter((row) => row.state === "out");

  return [
    ...sortRows(running, "attention"),
    ...sortRows(out, "name"),
  ].slice(0, limit);
}

/** "8 out of stock · 2 running low · 1 to watch", without the zeros. */
export function attentionSummary(rows: readonly StockRow[]): string {
  const count = (state: StockStatus) =>
    rows.filter((row) => row.state === state).length;

  const parts: Array<[number, string]> = [
    [count("out"), "out of stock"],
    [count("low"), "running low"],
    [count("watch"), "to watch"],
  ];

  return parts
    .filter(([total]) => total > 0)
    .map(([total, label]) => `${formatNumber(total)} ${label}`)
    .join(" · ");
}

/* ---------- History ---------- */

export type SoldPerDay = { date: string; sold: number };

/**
 * Units sold on each counted day, oldest first. Days without a count are
 * left out on purpose: no count is not the same as nothing sold.
 */
export function aggregateSoldPerDay(
  rows: readonly StockHistoryRow[],
): SoldPerDay[] {
  const totals = new Map<string, number>();

  for (const row of rows) {
    totals.set(row.stockDate, (totals.get(row.stockDate) ?? 0) + row.sold);
  }

  return [...totals]
    .map(([date, sold]) => ({ date, sold }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** One drink's counts, oldest first. */
export function seriesForDrink(
  rows: readonly StockHistoryRow[],
  drinkName: string,
): StockHistoryRow[] {
  return rows
    .filter((row) => row.drinkName === drinkName)
    .sort((a, b) => a.stockDate.localeCompare(b.stockDate));
}

/* ---------- Wording ---------- */

export const STATUS_LABEL: Record<Exclude<StockStatus, "idle">, string> = {
  out: "Out",
  low: "Low",
  watch: "Watch",
  ok: "OK",
};

/** "Sells about 3.5 a day" */
export function sellsText(row: StockRow): string {
  if (row.avgDailySold14 <= 0) {
    return "No recent sales";
  }

  const rounded = Math.round(row.avgDailySold14 * 10) / 10;

  return rounded > 0
    ? `Sells about ${formatNumber(rounded)} a day`
    : "Sells less than 0.1 a day";
}

/** "About 7 days left", or null when out or not selling. */
export function daysLeftText(row: StockRow): string | null {
  if (row.days === null || row.state === "out") {
    return null;
  }

  if (row.days < 1) {
    return "Less than a day left";
  }

  const days = Math.round(row.days);

  return `About ${formatNumber(days)} ${days === 1 ? "day" : "days"} left`;
}

/** "Down 6 since 19 Dec", "Up 12 since 19 Dec", "No change since 19 Dec". */
export function changeText(
  value: number | null,
  previousAsOf: string | null | undefined,
): string {
  if (value === null) {
    return "No earlier count";
  }

  const previous = parseYmd(previousAsOf);
  const since = previous ? ` since ${formatDayShortMonth(previous)}` : "";

  if (value === 0) {
    return `No change${since}`;
  }

  return `${value < 0 ? "Down" : "Up"} ${formatNumber(Math.abs(value))}${since}`;
}
