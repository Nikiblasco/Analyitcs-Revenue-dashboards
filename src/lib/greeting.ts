const LAGOS_TIME_ZONE = "Africa/Lagos";

const LAGOS_HOUR_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: LAGOS_TIME_ZONE,
  hour: "numeric",
  hourCycle: "h23",
});

const LAGOS_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: LAGOS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Hour of the day (0-23) in Lagos, regardless of the device clock/timezone. */
export function getLagosHour(date: Date): number {
  const part = LAGOS_HOUR_FORMAT.formatToParts(date).find(
    (item) => item.type === "hour",
  );
  const hour = Number(part?.value);

  if (Number.isFinite(hour)) {
    return hour % 24;
  }

  // Lagos is UTC+1 all year (no daylight saving).
  return (date.getUTCHours() + 1) % 24;
}

export type LagosToday = {
  year: number;
  /** 1-12 */
  month: number;
  /** 1-31 */
  day: number;
};

/**
 * Today's calendar date in Lagos (not the device's), as plain numbers.
 * Use this instead of `new Date()` wherever "today" decides a date range.
 */
export function getLagosToday(date: Date = new Date()): LagosToday {
  const parts = LAGOS_DATE_FORMAT.formatToParts(date);
  const pick = (type: string) =>
    Number(parts.find((item) => item.type === type)?.value);

  const year = pick("year");
  const month = pick("month");
  const day = pick("day");

  if (
    Number.isFinite(year) &&
    Number.isFinite(month) &&
    Number.isFinite(day)
  ) {
    return { year, month, day };
  }

  // Fallback: Lagos is UTC+1 all year, so shift the UTC clock by one hour.
  const shifted = new Date(date.getTime() + 60 * 60 * 1000);

  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
  };
}

/**
 * The greeting split in two: { lead: "Good afternoon", name: "Mrs. Eguruanya" }.
 * `name` is empty when no name is configured.
 */
export function getGreetingParts(
  date: Date,
  name: string,
): { lead: string; name: string } {
  const hour = getLagosHour(date);

  const period =
    hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return { lead: `Good ${period}`, name: name.trim() };
}

/**
 * "Good morning, Name." before 12:00, "Good afternoon, Name." from 12:00 up
 * to 17:00, "Good evening, Name." from 17:00 (Lagos time). With an empty name
 * it is just "Good evening." (no comma).
 */
export function getGreeting(date: Date, name: string): string {
  const parts = getGreetingParts(date, name);

  return parts.name
    ? `${parts.lead}, ${parts.name}.`
    : `${parts.lead}.`;
}
