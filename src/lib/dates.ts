/*
 * Date helpers for "YYYY-MM-DD" strings coming from the API.
 *
 * Never use `new Date("YYYY-MM-DD")` for display: it is parsed as UTC and
 * can show the previous day in timezones behind UTC. These helpers split the
 * string and work with plain year / month / day numbers instead.
 */

export type YMD = {
  year: number;
  /** 1-12 */
  month: number;
  /** 1-31 */
  day: number;
};

const MONTHS_SHORT = [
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

const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-12-12" -> { year: 2026, month: 12, day: 12 }, or null if invalid. */
export function parseYmd(value: string | undefined | null): YMD | null {
  if (!value) {
    return null;
  }

  const parts = value.slice(0, 10).split("-");

  if (parts.length !== 3) {
    return null;
  }

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  return { year, month, day };
}

/** Number of days from start to end, both included. At least 1. */
export function daysInclusive(start: YMD, end: YMD): number {
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const endUtc = Date.UTC(end.year, end.month - 1, end.day);

  return Math.max(1, Math.round((endUtc - startUtc) / 86_400_000) + 1);
}

/**
 * THE day count for a period given as two "YYYY-MM-DD" strings, both days
 * included ("2026-12-01" to "2026-12-21" is 21). Plain calendar arithmetic
 * on year / month / day numbers (UTC only to count days), so the device
 * time zone and daylight saving can never shift it. 0 when either date is
 * invalid. Every page that needs "days in the period" uses this.
 */
export function periodDayCount(
  start: string | undefined | null,
  end: string | undefined | null,
): number {
  const from = parseYmd(start);
  const to = parseYmd(end);

  return from && to ? daysInclusive(from, to) : 0;
}

/** { 2026, 12, 12 } -> "Dec 12" */
export function formatShortDate(date: YMD): string {
  return `${MONTHS_SHORT[date.month - 1]} ${date.day}`;
}

/** { 2026, 12, 12 } -> "12 December" */
export function formatDayMonth(date: YMD): string {
  return `${date.day} ${MONTHS_LONG[date.month - 1]}`;
}

/** { 2026, 12, 12 } -> "December" */
export function formatMonthName(date: YMD): string {
  return MONTHS_LONG[date.month - 1];
}

/**
 * Range label, with the year kept apart so a narrow screen can drop it.
 *
 * Dec 1 -> Dec 21 : { text: "Dec 1 – 21", year: "2026" }
 * Nov 28 -> Dec 3 : { text: "Nov 28 – Dec 3", year: "2026" }
 */
export function formatRange(
  start: YMD,
  end: YMD,
): { text: string; year: string } {
  const sameMonth =
    start.year === end.year && start.month === end.month;

  if (sameMonth && start.day === end.day) {
    return { text: formatShortDate(start), year: String(end.year) };
  }

  const text = sameMonth
    ? `${formatShortDate(start)} – ${end.day}`
    : `${formatShortDate(start)} – ${formatShortDate(end)}`;

  return { text, year: String(end.year) };
}

/** Range for headings and sub-lines: "1–19 Dec" (or "28 Nov – 3 Dec"). */
export function formatRangeCompact(start: YMD, end: YMD): string {
  const startMonth = MONTHS_SHORT[start.month - 1];
  const endMonth = MONTHS_SHORT[end.month - 1];

  if (start.year === end.year && start.month === end.month) {
    return start.day === end.day
      ? `${start.day} ${endMonth}`
      : `${start.day}–${end.day} ${endMonth}`;
  }

  return `${start.day} ${startMonth} – ${end.day} ${endMonth}`;
}

/** Range for spoken summaries: "1 to 19 December". */
export function formatRangeSpoken(start: YMD, end: YMD): string {
  if (start.year === end.year && start.month === end.month) {
    return `${start.day} to ${end.day} ${MONTHS_LONG[end.month - 1]}`;
  }

  return `${formatDayMonth(start)} to ${formatDayMonth(end)}`;
}

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** { 2025, 12, 20 } -> "20 Dec" */
export function formatDayShortMonth(date: YMD): string {
  return `${date.day} ${MONTHS_SHORT[date.month - 1]}`;
}

/**
 * { 2025, 12, 20 } -> "Sat 20 Dec". The year is added when it is not the
 * year of `today`, so an old date cannot be mistaken for a recent one.
 */
export function formatWeekdayDate(date: YMD, today: YMD): string {
  // UTC on both sides, so the device time zone cannot shift the weekday.
  const weekday = new Date(
    Date.UTC(date.year, date.month - 1, date.day),
  ).getUTCDay();

  const text = `${WEEKDAYS_SHORT[weekday]} ${formatDayShortMonth(date)}`;

  return date.year === today.year ? text : `${text} ${date.year}`;
}

/** Whole calendar days from one date to a later one (negative if earlier). */
export function daysBetween(from: YMD, to: YMD): number {
  const fromUtc = Date.UTC(from.year, from.month - 1, from.day);
  const toUtc = Date.UTC(to.year, to.month - 1, to.day);

  return Math.round((toUtc - fromUtc) / 86_400_000);
}
