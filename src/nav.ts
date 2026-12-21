import {
  BedDouble,
  FileText,
  LayoutGrid,
  Utensils,
  Wine,
  type LucideIcon,
} from "lucide-react";

/*
 * The app's navigation lives here and only here.
 *
 * - PRIMARY_NAV feeds the pill navigation (tablet / desktop) and the phone
 *   tab bar. To put a "Stock" tab in place of "Reports" later, change this
 *   one array (and add the page in App.tsx).
 *
 * Pages are real routes (HashRouter, so the app works on any static host):
 * each item has a `path`, and App.tsx, the pill navigation and the phone tab
 * bar are all driven from this one array. Unknown paths go to the Overview.
 */

export type PageKey =
  | "overview"
  | "lodging"
  | "bar"
  | "kitchen"
  | "reports";

export type NavItem = {
  page: PageKey;
  /** Route path inside the hash router: "/", "/lodging", ... */
  path: string;
  label: string;
  icon: LucideIcon;
};

export const PRIMARY_NAV: readonly NavItem[] = [
  { page: "overview", path: "/", label: "Overview", icon: LayoutGrid },
  { page: "lodging", path: "/lodging", label: "Lodging", icon: BedDouble },
  { page: "bar", path: "/bar", label: "Bar", icon: Wine },
  { page: "kitchen", path: "/kitchen", label: "Kitchen", icon: Utensils },
  { page: "reports", path: "/reports", label: "Reports", icon: FileText },
];

/** The page a URL path belongs to; unknown paths count as the Overview. */
export function pageForPath(pathname: string): PageKey {
  const match = PRIMARY_NAV.find((item) =>
    item.path === "/"
      ? pathname === "/"
      : pathname === item.path || pathname.startsWith(`${item.path}/`),
  );

  return match?.page ?? "overview";
}

/** Pages whose numbers follow the current (Lagos) month-to-date period. */
export const PERIOD_PAGES: readonly PageKey[] = ["overview", "lodging"];
