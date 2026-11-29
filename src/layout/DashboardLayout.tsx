import {
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { Menu } from "lucide-react";

import Sidebar, {
  type PageKey,
} from "../components/Sidebar";

type DashboardLayoutProps = {
  children: ReactNode;
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
};

export default function DashboardLayout({
  children,
  currentPage,
  onNavigate,
}: DashboardLayoutProps) {
  const [
    isSidebarOpen,
    setIsSidebarOpen,
  ] = useState(false);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(false);
      }
    }

    window.addEventListener(
      "resize",
      handleResize,
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize,
      );
    };
  }, []);

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
        isOpen={isSidebarOpen}
        onClose={() =>
          setIsSidebarOpen(false)
        }
      />

      <main className="content">
        <div className="mobile-topbar">
          <button
            type="button"
            className="mobile-menu-button"
            aria-label="Open navigation menu"
            onClick={() =>
              setIsSidebarOpen(true)
            }
          >
            <Menu size={22} />
          </button>

          <span className="mobile-topbar-title">
            NIKI&apos;S ANALYTICS
          </span>
        </div>

        {children}
      </main>
    </div>
  );
}