const LAGOS_HOUR_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "numeric",
  hourCycle: "h23",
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

/**
 * "Good morning, Name." before 12:00, "Good afternoon, Name." from 12:00 up
 * to 17:00, "Good evening, Name." from 17:00 (Lagos time). With an empty name
 * it is just "Good evening." (no comma).
 */
export function getGreeting(date: Date, name: string): string {
  const hour = getLagosHour(date);

  const period =
    hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  const trimmedName = name.trim();

  return trimmedName
    ? `Good ${period}, ${trimmedName}.`
    : `Good ${period}.`;
}
