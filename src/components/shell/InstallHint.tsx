import { X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import {
  clearInstallPrompt,
  getInstallPrompt,
  subscribeInstallPrompt,
} from "../../pwa";

const DISMISS_KEY = "nikis-analytics.install-dismissed";

/* Every storage call is wrapped: private mode and blocked storage throw. */
function wasDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    window.localStorage.setItem(DISMISS_KEY, "1");
  } catch {
    // Not saved: the card may show again next time.
  }
}

type NavigatorWithStandalone = Navigator & { standalone?: boolean };

function isStandalone(): boolean {
  return (
    (navigator as NavigatorWithStandalone).standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

/** iPhone / iPad Safari (not Chrome, Firefox or Edge on iOS). */
function isIosSafari(): boolean {
  const ua = navigator.userAgent;

  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    // iPadOS reports itself as a Mac with a touch screen.
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  return isIos && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
}

/*
 * Small dismissible card on the Overview (after login): "Install Luxarna
 * Analytics". Android and desktop Chrome get an Install button; iPhone
 * Safari gets the Share > Add to Home Screen instructions. Never shown when
 * the app is already installed or after it was dismissed.
 */
export default function InstallHint() {
  const [dismissed, setDismissed] = useState(wasDismissed);
  const [iconMissing, setIconMissing] = useState(false);

  const prompt = useSyncExternalStore(
    subscribeInstallPrompt,
    getInstallPrompt,
    () => null,
  );

  if (dismissed || isStandalone()) {
    return null;
  }

  const showIosHelp = !prompt && isIosSafari();

  if (!prompt && !showIosHelp) {
    return null;
  }

  function dismiss() {
    rememberDismissed();
    setDismissed(true);
  }

  async function install() {
    if (!prompt) {
      return;
    }

    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      // The browser refused or the prompt was closed: nothing to do.
    }

    // The browser allows one prompt per event.
    clearInstallPrompt();
  }

  return (
    <section
      className="ov-card install-hint"
      aria-label="Install Luxarna Analytics"
    >
      {!iconMissing && (
        <img
          className="install-hint__icon"
          src={`${import.meta.env.BASE_URL}icons/pwa-192.png`}
          alt=""
          width={44}
          height={44}
          onError={() => setIconMissing(true)}
        />
      )}

      <div className="install-hint__text">
        <h2 className="install-hint__title">Install Luxarna Analytics</h2>

        {showIosHelp && (
          <p>Install this app: tap Share, then Add to Home Screen.</p>
        )}
      </div>

      {prompt && (
        <button
          type="button"
          className="btn-sage btn-sage--small"
          onClick={install}
        >
          Install
        </button>
      )}

      <button
        type="button"
        className="install-hint__close"
        aria-label="Dismiss"
        onClick={dismiss}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </section>
  );
}
