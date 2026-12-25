import { NavLink } from "react-router-dom";

import { NAV_ITEMS } from "../../nav";

type TabBarProps = {
  /**
   * bar: floating pill at the bottom (phone upright, items with phoneTab).
   * side: slim column on the left (phone sideways, every page).
   */
  variant?: "bar" | "side";
};

/** Navigation for phones. Links come from nav.ts. */
export default function TabBar({ variant = "bar" }: TabBarProps) {
  const isSide = variant === "side";

  return (
    <nav className={isSide ? "side-nav" : "tab-bar"} aria-label="Main">
      <ul>
        {NAV_ITEMS.filter((item) => isSide || item.phoneTab).map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.page}>
              <NavLink
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  isActive ? "tab is-active" : "tab"
                }
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
