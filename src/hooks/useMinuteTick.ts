import { useEffect, useState } from "react";

/**
 * Returns the current time and refreshes it once a minute (and when the tab
 * becomes visible again). Use it only inside small components, so the
 * re-render stays tiny.
 */
export function useMinuteTick(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const refresh = () => setNow(new Date());

    const timer = window.setInterval(refresh, 60_000);

    const onVisible = () => {
      if (!document.hidden) {
        refresh();
      }
    };

    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return now;
}
