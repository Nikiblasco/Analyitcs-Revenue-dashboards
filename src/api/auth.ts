import { ADMIN_TOKEN_URL } from "../config";
import { fetchText } from "./http";

export type Session = {
  token: string;
  /** Unix time in seconds. */
  expiresAt: number;
};

/**
 * Response of POST /api/admin/token (LuxarnaHotelSpa server/auth.ts):
 * { token, tokenType: "Bearer", expiresAt, scope }, expiresAt in Unix seconds.
 * accessToken / data.token / expiresIn are accepted too, in case the server
 * shape changes.
 */
type TokenResponse = {
  token?: unknown;
  accessToken?: unknown;
  data?: { token?: unknown; expiresAt?: unknown; expiresIn?: unknown };
  expiresAt?: unknown;
  expiresIn?: unknown;
};

/** Login failure with a message that can be shown to the user. */
export class LoginError extends Error {}

/** Logs the real cause in development only. Never pass the password or token. */
export function logLoginDebug(message: string, detail?: unknown) {
  if (import.meta.env.DEV) {
    console.error(`[auth] ${message}`, detail ?? "");
  }
}

/** Accepts expiresAt in seconds or milliseconds, or expiresIn in seconds. */
function readExpiry(body: TokenResponse): number | null {
  const expiresAt = body.expiresAt ?? body.data?.expiresAt;
  if (typeof expiresAt === "number" && Number.isFinite(expiresAt)) {
    // Anything past year ~5000 in seconds is really milliseconds.
    return expiresAt > 1e11 ? Math.floor(expiresAt / 1000) : expiresAt;
  }

  const expiresIn = body.expiresIn ?? body.data?.expiresIn;
  if (typeof expiresIn === "number" && Number.isFinite(expiresIn)) {
    return Math.floor(Date.now() / 1000) + expiresIn;
  }

  return null;
}

/**
 * `remember` asks the server for a longer-lived token. A server that ignores it
 * just returns its normal (15-minute) token, which works the same way.
 */
export async function requestToken(
  password: string,
  remember = false,
): Promise<Session> {
  let response: Response;
  let raw: string;

  try {
    ({ response, text: raw } = await fetchText(ADMIN_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ password, remember }),
    }));
  } catch (networkError) {
    logLoginDebug(`Request to ${ADMIN_TOKEN_URL} failed`, networkError);
    throw new LoginError(
      networkError instanceof Error
        ? networkError.message
        : "Could not reach the server. Check your connection.",
    );
  }

  if (response.status === 401) {
    throw new LoginError("Incorrect password.");
  }

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get("Retry-After"));
    const wait =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? ` Try again in about ${Math.ceil(retryAfter / 60)} minute(s).`
        : " Please wait a few minutes and try again.";
    throw new LoginError(`Too many login attempts.${wait}`);
  }

  if (response.status === 503) {
    throw new LoginError("Admin login is not configured on the server.");
  }

  if (response.status >= 500) {
    logLoginDebug(`Token endpoint returned ${response.status}`);
    throw new LoginError(
      `The server had a problem (error ${response.status}). Please try again shortly.`,
    );
  }

  if (!response.ok) {
    logLoginDebug(`Token endpoint returned ${response.status}`);
    throw new LoginError(
      `Login failed (status ${response.status}). Please try again.`,
    );
  }

  // Read as text so a non-JSON body (e.g. the site's index.html from
  // an SPA fallback when the route is not deployed) gives a clear error.
  const contentType = response.headers.get("Content-Type") ?? "";

  let body: TokenResponse;
  try {
    body = JSON.parse(raw) as TokenResponse;
  } catch {
    const looksLikeHtml =
      contentType.includes("text/html") || /^\s*</.test(raw);
    logLoginDebug(
      `Token endpoint returned ${response.status} with non-JSON body (Content-Type: ${contentType || "none"})`,
    );
    throw new LoginError(
      looksLikeHtml
        ? "The server returned a web page instead of a login response. The login endpoint is probably not deployed on the server yet."
        : "The server returned an unexpected response format.",
    );
  }

  const token =
    typeof body.token === "string"
      ? body.token
      : typeof body.accessToken === "string"
        ? body.accessToken
        : typeof body.data?.token === "string"
          ? body.data.token
          : null;

  const expiresAt = readExpiry(body);

  if (!token || expiresAt === null) {
    logLoginDebug(
      "Token response is missing token/expiry. Fields received:",
      body && typeof body === "object" ? Object.keys(body) : typeof body,
    );
    throw new LoginError("The server returned an unexpected response format.");
  }

  if (expiresAt <= Date.now() / 1000) {
    logLoginDebug(
      "Token is already expired on arrival; check the server and device clocks.",
    );
    throw new LoginError(
      "The server issued an already-expired session. Check that this device's clock is correct.",
    );
  }

  return { token, expiresAt };
}
