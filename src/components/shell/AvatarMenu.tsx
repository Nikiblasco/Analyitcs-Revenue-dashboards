import { LogOut } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { NavLink } from "react-router-dom";

import { GREETING_NAME } from "../../config";
import { useAnalytics } from "../../context/AnalyticsContext";
import { useAuth } from "../../context/AuthContext";
import { useBackToClose } from "../../hooks/useBackToClose";
import { useMinuteTick } from "../../hooks/useMinuteTick";
import { latestRecordDate } from "../../lib/overview";
import { NAV_ITEMS } from "../../nav";
import {
  setThemeChoice,
  useThemeChoice,
  type ThemeChoice,
} from "../../theme";

const THEMES: ReadonlyArray<{ value: ThemeChoice; label: string }> = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

type AvatarMenuProps = {
  /* Held by the layout, so turning the phone keeps the menu open. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Also list the pages that have no slot in the tab bar. */
  showLinks: boolean;
};

/** "Mrs. Eguruanya" -> "E" (first letter of the last word). */
function getInitial(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words[words.length - 1] ?? "";

  return last.charAt(0).toUpperCase() || "?";
}

/** "Updated just now" / "Updated 3 min ago" / "Updated 2 hr ago". */
function describeAge(lastUpdated: number, now: Date): string {
  const minutes = Math.max(
    0,
    Math.floor((now.getTime() - lastUpdated) / 60_000),
  );

  if (minutes < 1) {
    return "Updated just now";
  }

  if (minutes < 60) {
    return `Updated ${minutes} min ago`;
  }

  return `Updated ${Math.floor(minutes / 60)} hr ago`;
}

/*
 * Avatar menu: who is signed in, how fresh the records are, when the numbers
 * were last refreshed, the theme, and Log out. On phones it also links to the pages that
 * have no slot in the tab bar (phoneTab: false in nav.ts).
 * The "Records up to date through" line comes from the latest day in the
 * daily series with revenue; it is hidden when there is no daily series.
 */
export default function AvatarMenu({
  open,
  onOpenChange: setOpen,
  showLinks,
}: AvatarMenuProps) {
  const { logout } = useAuth();
  const { currentPeriod, lastUpdated, refreshFailed } = useAnalytics();
  const now = useMinuteTick();
  const theme = useThemeChoice();

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const updatedThrough = latestRecordDate(currentPeriod?.data.dailyRevenue);

  useBackToClose(open, () => setOpen(false));

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <div className="avatar-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="avatar-button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen(!open)}
      >
        {getInitial(GREETING_NAME)}
      </button>

      {open && (
        <div className="avatar-popover" id={menuId} role="menu">
          <div className="avatar-who" role="presentation">
            <p className="avatar-who__name">{GREETING_NAME}</p>

            {updatedThrough && (
              <p className="avatar-who__note">
                Records up to date through {updatedThrough}
              </p>
            )}

            {(refreshFailed || lastUpdated !== null) && (
              <p className="avatar-who__note" role="status">
                {refreshFailed
                  ? "Couldn't refresh, retrying"
                  : describeAge(lastUpdated as number, now)}
              </p>
            )}
          </div>

          {showLinks &&
            NAV_ITEMS.filter((item) => !item.phoneTab).map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.page}
                  to={item.path}
                  /* Takes the place of the open menu's history entry. */
                  replace
                  role="menuitem"
                  className="avatar-item"
                  onClick={() => setOpen(false)}
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}

          <div className="theme-choice" role="group" aria-label="Theme">
            <span className="theme-choice__label" aria-hidden="true">
              Theme
            </span>

            <div className="seg">
              {THEMES.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={theme === value}
                  className={theme === value ? "seg__tab is-active" : "seg__tab"}
                  onClick={() => setThemeChoice(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            role="menuitem"
            className="avatar-item"
            onClick={() => {
              setOpen(false);
              logout();
            }}
          >
            <LogOut size={18} aria-hidden="true" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
