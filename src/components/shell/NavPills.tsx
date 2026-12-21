import { NavLink } from "react-router-dom";

import { PRIMARY_NAV } from "../../nav";

/** Pill navigation for tablet and desktop. Links come from nav.ts. */
export default function NavPills() {
  return (
    <nav className="nav-pills" aria-label="Main">
      <ul>
        {PRIMARY_NAV.map((item) => (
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
