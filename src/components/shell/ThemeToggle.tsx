import { Moon, Sun } from "lucide-react";

import { setThemeChoice, useResolvedTheme } from "../../theme";

/*
 * One tap between light and dark. It saves Light or Dark, the same setting as
 * the avatar menu, where "System" can be chosen again.
 */
export default function ThemeToggle() {
  const isDark = useResolvedTheme() === "dark";
  const next = isDark ? "light" : "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={`Switch to ${next} mode`}
      /* An open menu closes on a tap outside it; this tap must not count. */
      onPointerDown={(event) => event.stopPropagation()}
      onClick={() => setThemeChoice(next)}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
