import { PRIMARY_NAV, type PageKey } from "../../nav";

type NavPillsProps = {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
};

/** Pill navigation for tablet and desktop. */
export default function NavPills({
  currentPage,
  onNavigate,
}: NavPillsProps) {
  return (
    <nav className="nav-pills" aria-label="Main">
      <ul>
        {PRIMARY_NAV.map((item) => {
          const isActive = item.page === currentPage;

          return (
            <li key={item.page}>
              <button
                type="button"
                className={
                  isActive ? "nav-pill is-active" : "nav-pill"
                }
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(item.page)}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
