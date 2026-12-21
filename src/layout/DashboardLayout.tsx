import type { ReactNode } from "react";

import AvatarMenu from "../components/shell/AvatarMenu";
import DateRangePill from "../components/shell/DateRangePill";
import HeroCard from "../components/shell/HeroCard";
import NavPills from "../components/shell/NavPills";
import TabBar from "../components/shell/TabBar";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { PERIOD_PAGES, type PageKey } from "../nav";

type DashboardLayoutProps = {
  children: ReactNode;
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
};

/*
 * The app shell.
 *
 *  desktop (1100+): photo rail on the left, pill nav + date + avatar on top
 *  tablet (700-1099): header row, hero banner (Overview), pill nav
 *  phone (under 700): header row, hero card (Overview), floating tab bar
 *
 * The hero belongs to the shell: it is the rail on desktop (every page) and
 * a banner on tablet / phone (Overview only).
 */
export default function DashboardLayout({
  children,
  currentPage,
  onNavigate,
}: DashboardLayoutProps) {
  const breakpoint = useBreakpoint();

  const showPeriod = PERIOD_PAGES.includes(currentPage);
  const isOverview = currentPage === "overview";

  return (
    <div className={`shell shell--${breakpoint}`}>
      <a className="skip-link" href="#content">
        Skip to content
      </a>

      {breakpoint === "desktop" && (
        <aside className="shell-rail">
          <HeroCard variant="rail" />
        </aside>
      )}

      <div className="shell-main">
        {breakpoint === "desktop" ? (
          <header className="shell-bar">
            <NavPills
              currentPage={currentPage}
              onNavigate={onNavigate}
            />

            <div className="shell-bar__end">
              {showPeriod && <DateRangePill />}
              <AvatarMenu onNavigate={onNavigate} />
            </div>
          </header>
        ) : (
          <>
            <header className="shell-top">
              <div className="brand">
                <span className="brand__name">LUXARNA</span>
                <span className="brand__sub">ANALYTICS</span>
              </div>

              <div className="shell-bar__end">
                {showPeriod && <DateRangePill />}
                <AvatarMenu onNavigate={onNavigate} />
              </div>
            </header>

            {isOverview && <HeroCard variant="banner" />}

            {breakpoint === "tablet" && (
              <NavPills
                currentPage={currentPage}
                onNavigate={onNavigate}
              />
            )}
          </>
        )}

        <div className="shell-content" id="content" tabIndex={-1}>
          {children}
        </div>
      </div>

      {breakpoint === "phone" && (
        <TabBar
          currentPage={currentPage}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
