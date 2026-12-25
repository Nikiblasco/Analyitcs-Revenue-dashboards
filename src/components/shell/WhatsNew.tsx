import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAnalytics } from "../../context/AnalyticsContext";
import { useOverlayOpen } from "../../hooks/useBackToClose";
import { usePageVisible } from "../../hooks/usePageVisible";
import { claimNote, hasUnseenNote } from "../../lib/whatsNewSeen";
import { WHATS_NEW } from "../../whatsNew";

const VISIBLE_MS = 10_000;
/** After the numbers arrive, or a panel closes: let the page settle first. */
const SETTLE_MS = 800;
/** Same as the fade in styles/shell.css. */
const FADE_MS = 200;

/** Typing, or choosing from a native list: not the moment for a note. */
function isUsingField(): boolean {
  return Boolean(document.activeElement?.matches("input, select, textarea"));
}

/*
 * One small card after an update, shown once per device and note. It needs no
 * tap: it closes by itself, and waits while it is touched, hovered or
 * focused, while a menu or panel is open, and while the app is in the
 * background. It never takes the focus and is not part of the page flow.
 */
export default function WhatsNew() {
  const { currentPeriod } = useAnalytics();
  const overlayOpen = useOverlayOpen();
  const pageVisible = usePageVisible();

  const [phase, setPhase] = useState<"waiting" | "open" | "closing" | "done">(
    () => (hasUnseenNote() ? "waiting" : "done"),
  );
  const [isPointed, setIsPointed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const remaining = useRef(VISIBLE_MS);

  const canShow = currentPeriod !== null && !overlayOpen && pageVisible;

  useEffect(() => {
    if (phase !== "waiting" || !canShow) {
      return;
    }

    let timer: number;

    const tryToShow = () => {
      if (isUsingField()) {
        timer = window.setTimeout(tryToShow, SETTLE_MS);
        return;
      }

      // Saved first: whatever happens next, it never comes back.
      setPhase(claimNote() ? "open" : "done");
    };

    timer = window.setTimeout(tryToShow, SETTLE_MS);

    return () => window.clearTimeout(timer);
  }, [phase, canShow]);

  const isPaused = isPointed || isFocused || overlayOpen || !pageVisible;

  useEffect(() => {
    if (phase !== "open" || isPaused) {
      return;
    }

    const startedAt = performance.now();
    const timer = window.setTimeout(
      () => setPhase("closing"),
      remaining.current,
    );

    return () => {
      window.clearTimeout(timer);
      remaining.current -= performance.now() - startedAt;
    };
  }, [phase, isPaused]);

  useEffect(() => {
    if (phase !== "closing") {
      return;
    }

    const timer = window.setTimeout(() => setPhase("done"), FADE_MS);

    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "done") {
    return null;
  }

  const isShown = phase !== "waiting";
  const note = WHATS_NEW[0];

  return (
    <div
      className={[
        "whats-new",
        isShown ? "is-shown" : "",
        phase === "closing" ? "is-closing" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onPointerEnter={() => setIsPointed(true)}
      onPointerLeave={() => setIsPointed(false)}
      onPointerCancel={() => setIsPointed(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    >
      {/* In the page before its text, or screen readers would not announce it. */}
      <div className="whats-new__text" role="status">
        {isShown && (
          <>
            <p className="whats-new__title">{note.title}</p>
            {note.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </>
        )}
      </div>

      {isShown && (
        <button
          type="button"
          className="whats-new__close"
          aria-label="Close this note"
          onClick={() => setPhase("closing")}
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
