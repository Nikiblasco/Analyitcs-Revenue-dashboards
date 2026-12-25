import { WHATS_NEW } from "../whatsNew";

/*
 * Which "what's new" note this device has seen. One saved value:
 *   the id of the last note that was shown, or
 *   "none" for someone who used the app before these notes existed.
 *
 * Without storage nothing can be remembered, so nothing is shown.
 */

const SEEN_KEY = "nikis-analytics.whats-new";
const NONE = "none";

/* Everything that versions without these notes could save on a device. */
const EARLIER_KEYS = [
  "nikis-analytics.session",
  "nikis-analytics.theme",
  "nikis-analytics.install-dismissed",
];

/**
 * Called once at startup, before anyone can log in. On the first start with
 * these notes it tells the two kinds of user apart: with a login or setting
 * already saved it is an existing user, who still gets the note. With nothing
 * saved it is a first visit, and today's note counts as seen.
 */
export function startWhatsNew() {
  try {
    const { localStorage } = window;

    if (localStorage.getItem(SEEN_KEY) !== null) {
      return;
    }

    const usedBefore = EARLIER_KEYS.some(
      (key) => localStorage.getItem(key) !== null,
    );

    localStorage.setItem(SEEN_KEY, usedBefore ? NONE : WHATS_NEW[0].id);
  } catch {
    // Blocked or full storage: no note.
  }
}

/** True when the newest note has not been shown on this device. */
export function hasUnseenNote(): boolean {
  try {
    const seen = window.localStorage.getItem(SEEN_KEY);

    return seen !== null && seen !== WHATS_NEW[0].id;
  } catch {
    return false;
  }
}

/** Remembers the newest note. False when it was seen, or cannot be saved. */
export function claimNote(): boolean {
  if (!hasUnseenNote()) {
    return false;
  }

  try {
    window.localStorage.setItem(SEEN_KEY, WHATS_NEW[0].id);
  } catch {
    return false;
  }

  return !hasUnseenNote();
}
