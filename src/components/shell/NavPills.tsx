import { NavLink } from "react-router-dom";

import { NAV_ITEMS } from "../../nav";

/** Pill navigation for tablet and desktop. Links come from nav.ts. */
export default function NavPills() {
  return (
    <nav className="nav-pills" aria-label="Main">
      <ul>
        {NAV_ITEMS.map((item) => (
          <li key={item.page}>
            <NavLink
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-pill is-active" : "nav-pill"
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
