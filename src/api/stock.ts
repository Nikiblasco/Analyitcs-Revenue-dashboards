import { RequestError, fetchText } from "./http";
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
  const { response, text } = await fetchText(
    url,
    {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
    signal,
  );

  if (response.status === 401) {
    throw new StockUnauthorizedError("Session expired.");
  }

  if (!response.ok) {
    throw new RequestError(
      `The server had a problem (error ${response.status}). Please try again shortly.`,
    );
  }

  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    // For example the site's index.html, when the route is not deployed.
    throw new RequestError(
      "The server sent an unexpected bar stock response.",
      { cause },
    );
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
