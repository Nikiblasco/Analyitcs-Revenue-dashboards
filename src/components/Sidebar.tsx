import {
  BarChart3,
  BedDouble,
  CookingPot,
  GlassWater,
  LayoutDashboard,
  Settings,
  X,
} from "lucide-react";

export type PageKey =
  | "overview"
  | "lodging"
  | "bar"
  | "kitchen"
  | "reports"
  | "settings";

type SidebarProps = {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  isOpen: boolean;
  onClose: () => void;
};

const menuItems: {
  label: string;
  page: PageKey;
  icon: typeof LayoutDashboard;
}[] = [
  {
    label: "Overview",
    page: "overview",
    icon: LayoutDashboard,
  },
  {
    label: "Lodging",
    page: "lodging",
    icon: BedDouble,
  },
  {
    label: "Bar",
    page: "bar",
    icon: GlassWater,
  },
  {
    label: "Kitchen",
    page: "kitchen",
    icon: CookingPot,
  },
  {
    label: "Reports",
    page: "reports",
    icon: BarChart3,
  },
  {
    label: "Settings",
    page: "settings",
    icon: Settings,
  },
];

function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
}: SidebarProps) {
  function handleNavigate(page: PageKey) {
    onNavigate(page);
    onClose();
  }

  return (
    <>
      <button
        type="button"
        className={`sidebar-backdrop ${
          isOpen ? "visible" : ""
        }`}
        aria-label="Close navigation menu"
        onClick={onClose}
      />

      <aside
        className={`sidebar ${
          isOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <span className="brand-mark">N</span>

            <div>
              <h2>NIKI&apos;S</h2>
              <p>ANALYTICS</p>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-button"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map(
            ({ label, page, icon: Icon }) => (
              <button
                className={`sidebar-link ${
                  currentPage === page
                    ? "active"
                    : ""
                }`}
                key={page}
                type="button"
                onClick={() =>
                  handleNavigate(page)
                }
              >
                <Icon size={20} />

                <span>{label}</span>
              </button>
            ),
          )}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;