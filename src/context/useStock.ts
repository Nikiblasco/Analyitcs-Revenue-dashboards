import { createContext, useContext } from "react";

import type { StockHistory, StockLatest } from "../lib/stock";

export type StockContextValue = {
  latest: StockLatest | null;
  /** True only while nothing has loaded yet (first load, or its retry). */
  isLoading: boolean;
  /** True while any /latest request is in flight. */
  isRefreshing: boolean;
  /** Message of a failed load that left nothing to show. */
  error: string;
  /** True when the newest background refresh failed (old numbers kept). */
  refreshFailed: boolean;
  /** Time (ms since 1970) of the last successful load, or null. */
  lastUpdated: number | null;
  refreshStock: () => void;

  /** Null until loaded, and when the server cannot provide it. */
  history: StockHistory | null;
  /** Called by the Stock page when it opens; loads history if needed. */
  requestHistory: () => void;
};

export const StockContext = createContext<StockContextValue | null>(null);

export function useStock(): StockContextValue {
  const context = useContext(StockContext);

  if (!context) {
    throw new Error("useStock must be used inside StockProvider.");
  }

  return context;
}
