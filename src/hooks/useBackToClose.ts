import { useEffect, useRef, useSyncExternalStore } from "react";

/*
 * The Back button (or back swipe) closes an open menu or panel instead of
 * leaving the page.
 *
 * While something is open, one extra history entry with the same address sits
 * on top. Back removes that entry and closes what is open. Closing any other
 * way removes the entry again, so no "dead" Back presses are left behind.
 * The entry copies React Router's own state, so the router sees no change.
 */

const MARK = "overlay";

type Layer = { close: () => void };

const layers: Layer[] = [];
const layerListeners = new Set<() => void>();

function notifyLayers() {
  layerListeners.forEach((listener) => listener());
}

let timer: number | undefined;
/** True while our own history.back() is on its way. */
let removing = false;

function isMarked(): boolean {
  const state: unknown = window.history.state;

  return typeof state === "object" && state !== null && MARK in state;
}

/** Makes the history match what is open. */
function sync() {
  timer = undefined;

  if (removing) {
    return;
  }

  if (layers.length > 0 && !isMarked()) {
    window.history.pushState({ ...window.history.state, [MARK]: true }, "");
  } else if (layers.length === 0 && isMarked()) {
    removing = true;
    window.history.back();
  }
}

function schedule(delay: number) {
  window.clearTimeout(timer);
  timer = window.setTimeout(sync, delay);
}

window.addEventListener("popstate", () => {
  if (removing) {
    removing = false;
    schedule(0);
    return;
  }

  if (isMarked()) {
    // Forward (or a reload) landed on a leftover entry: step off it.
    schedule(0);
    return;
  }

  [...layers].forEach((layer) => layer.close());
});

// Reloaded with something open: the entry is still there, the panel is not.
if (isMarked()) {
  schedule(0);
}

export function useBackToClose(open: boolean, close: () => void) {
  const closeRef = useRef(close);

  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const layer: Layer = { close: () => closeRef.current() };

    layers.push(layer);
    notifyLayers();
    schedule(0);

    return () => {
      layers.splice(layers.indexOf(layer), 1);
      notifyLayers();
      // A tap that closes a menu may also be a tap on a link: let that
      // navigation go first, so our history.back() can never undo it.
      schedule(300);
    };
  }, [open]);
}

function subscribeLayers(listener: () => void): () => void {
  layerListeners.add(listener);

  return () => {
    layerListeners.delete(listener);
  };
}

/** True while any menu, panel or info bubble is open. */
export function useOverlayOpen(): boolean {
  return useSyncExternalStore(subscribeLayers, () => layers.length > 0);
}
