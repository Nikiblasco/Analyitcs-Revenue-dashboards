/*
 * Installable app plumbing: service worker registration, silent updates and
 * the browser's "install" prompt.
 *
 * Updates (nothing for the user to do):
 *   - a new version installs and takes over by itself (skipWaiting +
 *     clientsClaim in pwa/sw.js);
 *   - the page is reloaded to run it only when the app next returns to the
 *     foreground, never in the middle of use; otherwise the next launch
 *     simply loads it;
 *   - the app asks for a new version when it returns to the foreground and
 *     once an hour while it stays open.
 *
 * The service worker caches only the app shell, never data (see pwa/sw.js).
 */

const UPDATE_CHECK_MS = 60 * 60 * 1000;

export function registerPwa(): void {
  listenForInstallPrompt();

  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
    return;
  }

  const base = import.meta.env.BASE_URL;

  // An update, as opposed to the very first install, is a controller change
  // when the page already had a controller.
  const hadController = Boolean(navigator.serviceWorker.controller);
  let updateReady = false;
  let registration: ServiceWorkerRegistration | undefined;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) {
      updateReady = true;
    }
  });

  const checkForUpdate = () => {
    registration?.update().catch(() => {
      // Offline or server unreachable: try again at the next check.
    });
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      return;
    }

    if (updateReady) {
      // Returning to the app: run the new version now, once.
      updateReady = false;
      window.location.reload();
      return;
    }

    checkForUpdate();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${base}sw.js`, { scope: base })
      .then((value) => {
        registration = value;
        window.setInterval(checkForUpdate, UPDATE_CHECK_MS);
      })
      .catch((error: unknown) => {
        console.error("[pwa] Service worker registration failed:", error);
      });
  });
}

/* ---------- Install prompt (Android and desktop Chrome) ---------- */

/** The part of Chrome's beforeinstallprompt event that the app uses. */
export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredPrompt: InstallPromptEvent | null = null;
const installListeners = new Set<() => void>();

function notifyInstall() {
  installListeners.forEach((listener) => listener());
}

function listenForInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    // Keep the event so the app can show its own, dismissible card.
    event.preventDefault();
    deferredPrompt = event as InstallPromptEvent;
    notifyInstall();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notifyInstall();
  });
}

export function subscribeInstallPrompt(listener: () => void): () => void {
  installListeners.add(listener);

  return () => {
    installListeners.delete(listener);
  };
}

export function getInstallPrompt(): InstallPromptEvent | null {
  return deferredPrompt;
}

export function clearInstallPrompt(): void {
  deferredPrompt = null;
  notifyInstall();
}
