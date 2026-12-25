import { CalendarDays } from "lucide-react";

import { formatDayMonth, formatRange } from "../../lib/dates";
import { getLagosToday } from "../../lib/greeting";

/**
 * Read-only pill showing the current period: the 1st of this month up to
 * today, using the Africa/Lagos calendar date (not the device clock).
 * Same period the analytics are loaded for.
 */
export default function DateRangePill() {
  const today = getLagosToday();

  const start = { year: today.year, month: today.month, day: 1 };

  const { text, year } = formatRange(start, today);

  const spoken =
    today.day === 1
      ? formatDayMonth(today)
      : `${formatDayMonth(start)} to ${formatDayMonth(today)}`;

  return (
    <span
      className="date-pill"
      role="group"
      aria-label={`Period: ${spoken} ${year}`}
    >
      <CalendarDays size={16} aria-hidden="true" />
      <span aria-hidden="true">
        <span className="date-pill__full">
          {text}
          <span className="date-pill__year">, {year}</span>
        </span>
        {/* Narrow phones and large text: just the days. */}
        <span className="date-pill__short">
          {today.day === 1 ? text : `1–${today.day}`}
        </span>
      </span>
    </span>
  );
}
