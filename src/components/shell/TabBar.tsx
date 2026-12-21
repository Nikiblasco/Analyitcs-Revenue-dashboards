import { NavLink } from "react-router-dom";

import { PRIMARY_NAV } from "../../nav";

/** Floating pill tab bar for phones. Links come from nav.ts. */
export default function TabBar() {
  return (
    <nav className="tab-bar" aria-label="Main">
      <ul>
        {PRIMARY_NAV.map((item) => {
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
