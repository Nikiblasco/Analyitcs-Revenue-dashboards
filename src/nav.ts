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
 * Pages are switched with plain state in App.tsx. When URL routing is added
 * (react-router-dom), only this file and App.tsx need to change: give each
 * item a `path` and render <NavLink>s from the same arrays.
 */

export type PageKey =
  | "overview"
  | "lodging"
  | "bar"
  | "kitchen"
  | "reports";

export type NavItem = {
  page: PageKey;
  label: string;
  icon: LucideIcon;
};

export const PRIMARY_NAV: readonly NavItem[] = [
  { page: "overview", label: "Overview", icon: LayoutGrid },
  { page: "lodging", label: "Lodging", icon: BedDouble },
  { page: "bar", label: "Bar", icon: Wine },
  { page: "kitchen", label: "Kitchen", icon: Utensils },
  { page: "reports", label: "Reports", icon: FileText },
];

/** Pages whose numbers follow the current (Lagos) month-to-date period. */
export const PERIOD_PAGES: readonly PageKey[] = ["overview", "lodging"];
