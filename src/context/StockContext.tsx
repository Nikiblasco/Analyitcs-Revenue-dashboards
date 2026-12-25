import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  StockUnauthorizedError,
  fetchStockHistory,
  fetchStockLatest,
} from "../api/stock";
import type { StockHistory, StockLatest } from "../lib/stock";
import { useAuth } from "./AuthContext";
import { StockContext, type StockContextValue } from "./useStock";

const REFRESH_MS = 60_000;

/*
 * Bar stock data, shared by the Stock page and the Overview card, so there is
 * only ever one /latest request at a time. Same freshness rules as
 * AnalyticsContext; mounted inside the logged-in tree, so logging out drops
 * the data.
 */
export function StockProvider({ children }: { children: ReactNode }) {
  const { token, expireSession } = useAuth();

  const [latest, setLatest] = useState<StockLatest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [history, setHistory] = useState<StockHistory | null>(null);
  /* 0 until the Stock page opens; each opening adds one. */
  const [historyRequests, setHistoryRequests] = useState(0);

  const hasLoadedRef = useRef(false);
  /* A request is running: asking again meanwhile does nothing. */
  const isBusyRef = useRef(false);
  const isHistoryBusyRef = useRef(false);
  /* The count date the loaded history belongs to. */
  const historyAsOfRef = useRef<string | null>(null);

  const refreshStock = useCallback(() => {
    if (!isBusyRef.current) {
      setRefreshKey((current) => current + 1);
    }
  }, []);

  const requestHistory = useCallback(() => {
    if (!isHistoryBusyRef.current) {
      setHistoryRequests((current) => current + 1);
    }
  }, []);

  /* ---------- /latest ---------- */

  useEffect(() => {
    const controller = new AbortController();

    async function loadLatest() {
      if (!token) {
        return;
      }

      isBusyRef.current = true;
      setIsRefreshing(true);

      if (!hasLoadedRef.current) {
        setIsLoading(true);
        setError("");
      }

      try {
        const next = await fetchStockLatest(token, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        hasLoadedRef.current = true;
        setLatest(next);
        setError("");
        setRefreshFailed(false);
        setLastUpdated(Date.now());
      } catch (requestError) {
        if (controller.signal.aborted) {
          return;
        }

        if (requestError instanceof StockUnauthorizedError) {
          expireSession();
          return;
        }

        console.error(
          "[StockContext] Unable to load bar stock:",
          requestError,
        );

        if (hasLoadedRef.current) {
          setRefreshFailed(true);
        } else {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load bar stock.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          isBusyRef.current = false;
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    }

    void loadLatest();

    return () => {
      isBusyRef.current = false;
      controller.abort();
    };
  }, [refreshKey, token, expireSession]);

  /*
   * Every 60 seconds while the page is visible, once when it becomes visible
   * again, and once when the browser comes back online.
   */
  useEffect(() => {
    let timer: number | undefined;

    const stopTimer = () => {
      window.clearInterval(timer);
      timer = undefined;
    };

    const startTimer = () => {
      stopTimer();
      timer = window.setInterval(refreshStock, REFRESH_MS);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopTimer();
        return;
      }

      refreshStock();
      startTimer();
    };

    if (!document.hidden) {
      startTimer();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("online", refreshStock);

    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("online", refreshStock);
    };
  }, [refreshStock]);

  /* ---------- /history ---------- */

  const asOf = latest?.asOf ?? null;

  /*
   * Loaded the first time the Stock page opens, then again only when the
   * count date changes. A failed load is not repeated by the 60-second
   * refresh; it is tried again the next time the page opens.
   */
  useEffect(() => {
    if (
      !token ||
      asOf === null ||
      historyRequests === 0 ||
      historyAsOfRef.current === asOf
    ) {
      return;
    }

    const controller = new AbortController();

    isHistoryBusyRef.current = true;

    fetchStockHistory(token, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) {
          return;
        }

        historyAsOfRef.current = asOf;
        setHistory(next);
      })
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        if (requestError instanceof StockUnauthorizedError) {
          expireSession();
          return;
        }

        console.warn(
          "[StockContext] Bar stock history is unavailable:",
          requestError,
        );

        // History of an older count would contradict the list: hide it.
        historyAsOfRef.current = null;
        setHistory(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          isHistoryBusyRef.current = false;
        }
      });

    return () => {
      isHistoryBusyRef.current = false;
      controller.abort();
    };
  }, [asOf, expireSession, historyRequests, token]);

  const value = useMemo<StockContextValue>(
    () => ({
      latest,
      isLoading,
      isRefreshing,
      error,
      refreshFailed,
      lastUpdated,
      refreshStock,
      history,
      requestHistory,
    }),
    [
      latest,
      isLoading,
      isRefreshing,
      error,
      refreshFailed,
      lastUpdated,
      refreshStock,
      history,
      requestHistory,
    ],
  );

  return (
    <StockContext.Provider value={value}>{children}</StockContext.Provider>
  );
}
