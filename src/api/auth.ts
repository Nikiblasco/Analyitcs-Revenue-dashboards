import { ADMIN_TOKEN_URL } from "../config";

export type Session = {
  token: string;
  /** Unix time in seconds, as returned by the server. */
  expiresAt: number;
};

/** Response of POST /api/admin/token (LuxarnaHotelSpa server/auth.ts). */
type TokenResponse = {
  token: string;
  tokenType: "Bearer";
  expiresAt: number;
  scope: string;
};

/** Login failure with a message that can be shown to the user. */
export class LoginError extends Error {}

export async function requestToken(
  password: string,
): Promise<Session> {
  let response: Response;

  try {
    response = await fetch(ADMIN_TOKEN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ password }),
    });
  } catch {
    throw new LoginError(
      "Could not reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 401) {
    throw new LoginError("Incorrect password.");
  }

  if (response.status === 429) {
    throw new LoginError(
      "Too many login attempts. Please wait a few minutes and try again later.",
    );
  }

  if (response.status === 503) {
    throw new LoginError(
      "Admin login is not configured on the server.",
    );
  }

  if (!response.ok) {
    throw new LoginError(
      `Login failed (status ${response.status}). Please try again.`,
    );
  }

  const data =
    (await response.json()) as Partial<TokenResponse>;

  if (
    typeof data.token !== "string" ||
    typeof data.expiresAt !== "number"
  ) {
    throw new LoginError(
      "The server returned an unexpected response.",
    );
  }

  return {
    token: data.token,
    expiresAt: data.expiresAt,
  };
}
