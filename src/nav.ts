import {
  BedDouble,
  FileText,
  LayoutGrid,
  Package,
  Utensils,
  Wine,
  type LucideIcon,
} from "lucide-react";

/*
 * The app's navigation lives here and only here.
 *
 * NAV_ITEMS feeds the pill navigation (tablet / desktop, every item), the
 * phone tab bar (items with phoneTab: true, six at most) and the phone's
 * avatar menu (the other items, none at the moment).
 *
 * Pages are real routes (HashRouter, so the app works on any static host):
 * each item has a `path`, and App.tsx is driven from this one array too.
 * Unknown paths go to the Overview.
 */

export type PageKey =
  | "overview"
  | "lodging"
  | "bar"
  | "kitchen"
  | "stock"
  | "reports";

export type NavItem = {
  page: PageKey;
  /** Route path inside the hash router: "/", "/lodging", ... */
  path: string;
  label: string;
  icon: LucideIcon;
  /** Phone: true = in the tab bar, false = a link in the avatar menu. */
  phoneTab: boolean;
};

export const NAV_ITEMS: readonly NavItem[] = [
  {
    page: "overview",
    path: "/",
    label: "Overview",
    icon: LayoutGrid,
    phoneTab: true,
  },
  {
    page: "lodging",
    path: "/lodging",
    label: "Lodging",
    icon: BedDouble,
    phoneTab: true,
  },
  { page: "bar", path: "/bar", label: "Bar", icon: Wine, phoneTab: true },
  {
    page: "kitchen",
    path: "/kitchen",
    label: "Kitchen",
    icon: Utensils,
    phoneTab: true,
  },
  {
    page: "stock",
    path: "/stock",
    label: "Stock",
    icon: Package,
    phoneTab: true,
  },
  {
    page: "reports",
    path: "/reports",
    label: "Reports",
    icon: FileText,
    phoneTab: true,
  },
];

/** The page a URL path belongs to; unknown paths count as the Overview. */
export function pageForPath(pathname: string): PageKey {
  const match = NAV_ITEMS.find((item) =>
    item.path === "/"
      ? pathname === "/"
      : pathname === item.path || pathname.startsWith(`${item.path}/`),
  );

  return match?.page ?? "overview";
}

/** Pages whose numbers follow the current (Lagos) month-to-date period. */
export const PERIOD_PAGES: readonly PageKey[] = ["overview", "lodging"];
