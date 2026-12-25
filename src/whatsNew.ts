/*
 * The "what's new" notes, newest first. Only the first one is ever shown,
 * once per device, after the app has updated itself
 * (components/shell/WhatsNew.tsx).
 *
 * To announce something, add a note with a new id at the top. For a small
 * fix, change nothing here: the update then stays silent. Never change the
 * id of a note that is already out, or everyone sees it again.
 */

export type WhatsNewNote = {
  id: string;
  title: string;
  /** Up to three short lines. */
  lines:
    | readonly [string]
    | readonly [string, string]
    | readonly [string, string, string];
};

export const WHATS_NEW: readonly [WhatsNewNote, ...WhatsNewNote[]] = [
  {
    id: "2026-12-mobile",
    title: "Dashboard updated",
    lines: [
      "Dark mode: tap the sun or moon at the top.",
      "You can turn your phone sideways.",
      "Reports now has its own button in the menu.",
    ],
  },
];
