import { NavLink } from "react-router-dom";

import { NAV_ITEMS } from "../../nav";

/** Floating pill tab bar for phones. Links come from nav.ts. */
export default function TabBar() {
  return (
    <nav className="tab-bar" aria-label="Main">
      <ul>
        {NAV_ITEMS.filter((item) => item.phoneTab).map((item) => {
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
