import { useSyncExternalStore } from "react";

/*
 * phone   : under 700px
 * tablet  : 700px to 1099px
 * desktop : 1100px and up
 *
 * CSS media queries (styles/shell.css, styles/overview.css) use the same
 * numbers. This hook is only for places where a different component tree
 * is needed, so that just one version is mounted at a time.
 */
export type Breakpoint = "phone" | "tablet" | "desktop";

export const TABLET_MIN = 700;
export const DESKTOP_MIN = 1100;

const TABLET_QUERY = `(min-width: ${TABLET_MIN}px)`;
const DESKTOP_QUERY = `(min-width: ${DESKTOP_MIN}px)`;

function subscribe(onChange: () => void): () => void {
  const tablet = window.matchMedia(TABLET_QUERY);
  const desktop = window.matchMedia(DESKTOP_QUERY);

  tablet.addEventListener("change", onChange);
  desktop.addEventListener("change", onChange);

  return () => {
    tablet.removeEventListener("change", onChange);
    desktop.removeEventListener("change", onChange);
  };
}

function getSnapshot(): Breakpoint {
  if (window.matchMedia(DESKTOP_QUERY).matches) {
    return "desktop";
  }

  return window.matchMedia(TABLET_QUERY).matches ? "tablet" : "phone";
}

function getServerSnapshot(): Breakpoint {
  return "phone";
}

export function useBreakpoint(): Breakpoint {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
}

/*
 * A phone turned sideways: wide, but under 500px high. The same query is
 * used in styles/shell.css.
 */
const SHORT_QUERY = "(orientation: landscape) and (max-height: 499px)";

function subscribeShort(onChange: () => void): () => void {
  const short = window.matchMedia(SHORT_QUERY);

  short.addEventListener("change", onChange);

  return () => short.removeEventListener("change", onChange);
}

export function useShortLandscape(): boolean {
  return useSyncExternalStore(
    subscribeShort,
    () => window.matchMedia(SHORT_QUERY).matches,
    () => false,
  );
}
