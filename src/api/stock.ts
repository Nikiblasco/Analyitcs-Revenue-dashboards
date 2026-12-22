import { BAR_STOCK_HISTORY_URL, BAR_STOCK_LATEST_URL } from "../config";
import {
  isStockHistory,
  isStockLatest,
  type StockHistory,
  type StockLatest,
} from "../lib/stock";

/** Thrown when the API rejects the token (HTTP 401). */
export class StockUnauthorizedError extends Error {}

/* Same request shape as fetchAnalytics in AnalyticsContext. */
async function getJson(
  url: string,
  token: string,
  signal: AbortSignal,
): Promise<unknown> {
  const response = await fetch(url, {
    signal,
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401) {
    throw new StockUnauthorizedError("Session expired.");
  }

  if (!response.ok) {
    throw new Error(
      `Bar stock request failed with status ${response.status}.`,
    );
  }

  try {
    return (await response.json()) as unknown;
  } catch (parseError) {
    if (signal.aborted) {
      throw parseError;
    }

    // For example the site's index.html, when the route is not deployed.
    throw new Error("The server sent an unexpected bar stock response.", {
      cause: parseError,
    });
  }
}

export async function fetchStockLatest(
  token: string,
  signal: AbortSignal,
): Promise<StockLatest> {
  const body = await getJson(BAR_STOCK_LATEST_URL, token, signal);

  if (!isStockLatest(body)) {
    throw new Error("The server sent an unexpected bar stock response.");
  }

  return body;
}

/** Default range: the last 60 days ending at the newest count. */
export async function fetchStockHistory(
  token: string,
  signal: AbortSignal,
): Promise<StockHistory> {
  const body = await getJson(BAR_STOCK_HISTORY_URL, token, signal);

  if (!isStockHistory(body)) {
    throw new Error("The server sent an unexpected bar stock history.");
  }

  return body;
}
