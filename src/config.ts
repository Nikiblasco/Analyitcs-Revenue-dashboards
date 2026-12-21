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
