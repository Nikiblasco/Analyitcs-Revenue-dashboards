import { useSyncExternalStore } from "react";

/*
 * Text size. All font sizes are in rem, so the browser's own text-size
 * setting works by itself. The iPhone's setting does not reach web pages that
 * use their own fonts, so on iOS it is read from the system body font (17px
 * at the default setting) and applied to the root font size. At the default
 * setting nothing is changed.
 */

const IOS_BODY_PX = 17;
const MAX_SCALE = 2;
/**
 * From this text size on, or on a page this narrow (an upright phone zoomed to
 * 200%), CSS uses fewer columns: html[data-text="large"].
 */
const LARGE = 1.3;
const NARROW_PX = 300;

const listeners = new Set<() => void>();
let scale = 1;

function isIos(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    // iPadOS reports itself as a Mac with a touch screen.
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function iosScale(): number {
  const probe = document.createElement("span");

  probe.style.cssText =
    "position:absolute;visibility:hidden;font:-apple-system-body";
  document.documentElement.append(probe);

  const size = parseFloat(getComputedStyle(probe).fontSize);

  probe.remove();

  return Number.isFinite(size)
    ? Math.min(MAX_SCALE, Math.max(1, size / IOS_BODY_PX))
    : 1;
}

function measure() {
  const root = document.documentElement;

  if (isIos() && CSS.supports("font", "-apple-system-body")) {
    const ios = iosScale();

    root.style.fontSize = ios === 1 ? "" : `${16 * ios}px`;
  }

  const next = parseFloat(getComputedStyle(root).fontSize) / 16 || 1;

  if (next >= LARGE || window.innerWidth <= NARROW_PX) {
    root.dataset.text = "large";
  } else {
    delete root.dataset.text;
  }

  if (next !== scale) {
    scale = next;
    listeners.forEach((listener) => listener());
  }
}

/** Called once at startup; measures again when the app comes back. */
export function startTextScale() {
  measure();
  window.addEventListener("resize", measure);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      measure();
    }
  });
}

/** 1 at the default text size, 2 at 200%. For chart axes, which need px. */
export function useTextScale(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    () => scale,
  );
}
