import { useEffect, useState } from "react";

import { SLOW_AFTER_MS } from "../api/http";

/** True once `active` has been true for SLOW_AFTER_MS without a break. */
export function useSlow(active: boolean): boolean {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);

    return () => {
      window.clearTimeout(timer);
      setSlow(false);
    };
  }, [active]);

  return active && slow;
}
