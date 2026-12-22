import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";

import AvatarMenu from "../components/shell/AvatarMenu";
import DateRangePill from "../components/shell/DateRangePill";
import HeroCard from "../components/shell/HeroCard";
import NavPills from "../components/shell/NavPills";
import TabBar from "../components/shell/TabBar";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { PERIOD_PAGES, pageForPath } from "../nav";

type DashboardLayoutProps = {
  children: ReactNode;
};

function Brand() {
  return (
    <div className="brand">
      <span className="brand__name">LUXARNA</span>
      <span className="brand__sub">ANALYTICS</span>
    </div>
  );
}

/*
 * The app shell.
 *
 * Overview:
 *   desktop (1100+)       photo rail on the left, pill nav + date + avatar on top
 *   tablet (700-1099)     header row, hero banner, pill nav
 *   phone (under 700)     header row, hero card, floating tab bar
 *
 * Every other page (Lodging, Bar, Kitchen, Stock, Reports):
 *   tablet and desktop    compact top bar (wordmark, pill nav, date, avatar),
 *                         content centred at about 1200px
 *   phone                 header row and floating tab bar, as on the Overview
 *
 * The photo hero belongs to the Overview only.
 */
export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const breakpoint = useBreakpoint();
  const { pathname } = useLocation();
  const currentPage = pageForPath(pathname);

  const showPeriod = PERIOD_PAGES.includes(currentPage);
  const isOverview = currentPage === "overview";

  const isPhone = breakpoint === "phone";
  const hasRail = isOverview && breakpoint === "desktop";
  const hasTopBar = !isOverview && !isPhone;

  const shellClass = [
    "shell",
    `shell--${breakpoint}`,
    hasRail ? "shell--rail" : "",
    hasTopBar ? "shell--topbar" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const end = (
    <div className="shell-bar__end">
      {showPeriod && <DateRangePill />}
      <AvatarMenu />
    </div>
  );

  let header: ReactNode;

  if (hasRail) {
    header = (
      <header className="shell-bar">
        <NavPills />
        {end}
      </header>
    );
  } else if (hasTopBar) {
    header = (
      <header className="topbar">
        <Brand />
        <NavPills />
        {end}
      </header>
    );
  } else {
    header = (
      <>
        <header className="shell-top">
          <Brand />
          {end}
        </header>

        {isOverview && <HeroCard variant="banner" />}

        {breakpoint === "tablet" && (
          <NavPills />
        )}
      </>
    );
  }

  return (
    <div className={shellClass}>
      <a className="skip-link" href="#content">
        Skip to content
      </a>

      {hasRail && (
        <aside className="shell-rail">
          <HeroCard variant="rail" />
        </aside>
      )}

      <div className="shell-main">
        {header}

        <div className="shell-content" id="content" tabIndex={-1}>
          {children}
        </div>
      </div>

      {isPhone && (
        <TabBar />
      )}
    </div>
  );
}
