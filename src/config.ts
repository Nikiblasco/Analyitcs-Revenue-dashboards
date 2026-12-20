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
