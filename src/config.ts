/**
 * Full URL of the hotel analytics endpoint.
 * Override with VITE_ANALYTICS_API_URL (see .env.example).
 */
export const ANALYTICS_API_URL: string =
  import.meta.env.VITE_ANALYTICS_API_URL?.trim() ||
  "https://www.luxarnahotel.com/api/analytics";

/**
 * Token endpoint on the same server as the analytics API.
 */
export const ADMIN_TOKEN_URL: string = new URL(
  "/api/admin/token",
  ANALYTICS_API_URL,
).toString();

/**
 * Name used in the Overview greeting ("Good evening, <name>.").
 * Leave empty to show just "Good evening."
 */
export const GREETING_NAME = "Mrs. Eguruanya";

/**
 * Number of rooms at the hotel. Room-nights available in a period =
 * days in the period x TOTAL_ROOMS.
 */
export const TOTAL_ROOMS = 9;

/**
 * Occupancy target in percent (0-100), for the Lodging page's target card
 * and "progress to target" bar. Null means no target has been set, and the
 * page then shows no target line at all. Set a number here only when the
 * hotel has an agreed target.
 */
export const OCCUPANCY_TARGET: number | null = null;

/**
 * Bar stock endpoints, on the same server as the analytics API.
 */
export const BAR_STOCK_LATEST_URL: string = new URL(
  "/api/bar-stock/latest",
  ANALYTICS_API_URL,
).toString();

export const BAR_STOCK_HISTORY_URL: string = new URL(
  "/api/bar-stock/history",
  ANALYTICS_API_URL,
).toString();

/*
 * Bar stock rules. These numbers are ASSUMPTIONS, not agreed with the hotel
 * yet: confirm them and change them here only.
 */

/** Fewer than this many days of stock left counts as "Low". */
export const STOCK_LOW_DAYS = 3;

/** Fewer than this many days of stock left counts as "Watch". */
export const STOCK_WATCH_DAYS = 7;

/** A count older than this many days shows the amber "Counted N days ago". */
export const STOCK_STALE_DAYS = 2;

/** A count older than this many days asks for a new stock sheet. */
export const STOCK_VERY_STALE_DAYS = 14;

/** Days of stock at which the thin "days left" bar is full (display only). */
export const STOCK_BAR_FULL_DAYS = 14;
