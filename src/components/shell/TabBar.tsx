import { PRIMARY_NAV, type PageKey } from "../../nav";

type TabBarProps = {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
};

/** Floating pill tab bar for phones. Items come from nav.ts. */
export default function TabBar({
  currentPage,
  onNavigate,
}: TabBarProps) {
  return (
    <nav className="tab-bar" aria-label="Main">
      <ul>
        {PRIMARY_NAV.map((item) => {
          const isActive = item.page === currentPage;
          const Icon = item.icon;

          return (
            <li key={item.page}>
              <button
                type="button"
                className={isActive ? "tab is-active" : "tab"}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(item.page)}
              >
                <Icon size={20} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
