import { useSyncExternalStore } from "react";

/*
 * Light / dark theme.
 *
 * The choice (System, Light or Dark) is kept on this device. "System" follows
 * the phone or computer live. The colours themselves are in
 * styles/tokens.css, switched by <html data-theme="...">.
 *
 * The small script in index.html does the same work before the first paint;
 * keep its storage key and colours in step with this file.
 */

export type ThemeChoice = "system" | "light" | "dark";

const STORAGE_KEY = "nikis-analytics.theme";

/** Page background per theme, for the browser / phone status bar. */
const BAR_COLOR = { light: "#f1ece0", dark: "#161616" } as const;

const listeners = new Set<() => void>();
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function readChoice(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);

    return value === "light" || value === "dark" ? value : "system";
  } catch {
    // Blocked storage: follow the system.
    return "system";
  }
}

let choice = readChoice();

function resolveTheme(): "light" | "dark" {
  return choice === "system" ? (systemDark.matches ? "dark" : "light") : choice;
}

function apply() {
  const theme = resolveTheme();

  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", BAR_COLOR[theme]);
}

/** Colours and everything that shows the theme, at once. */
function update() {
  apply();
  listeners.forEach((listener) => listener());
}

/**
 * The same as a short cross-fade (styles/shell.css). Straight away with
 * Reduce Motion on, or in a browser without view transitions.
 */
function updateSoftly() {
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }

  // A second tap cuts the fade short, which rejects "ready". Not an error.
  document.startViewTransition(update).ready.catch(() => {});
}

/** Called once at startup: from now on the page follows the system live. */
export function startTheme() {
  apply();
  systemDark.addEventListener("change", update);

  // Changed in another tab of the same browser.
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      choice = readChoice();
      update();
    }
  });
}

export function setThemeChoice(next: ThemeChoice) {
  choice = next;

  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Blocked or full storage: the choice lasts until the app closes.
  }

  updateSoftly();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(subscribe, () => choice);
}

/** What is on screen now: "system" worked out to light or dark. */
export function useResolvedTheme(): "light" | "dark" {
  return useSyncExternalStore(subscribe, resolveTheme);
}
