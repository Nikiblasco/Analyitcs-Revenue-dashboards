import type { ComponentType } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import OfflineCard from "./components/shell/OfflineCard";
import { useAnalytics } from "./context/AnalyticsContext";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { useScrollKeeper } from "./hooks/useScrollKeeper";
import DashboardLayout from "./layout/DashboardLayout";
import { NAV_ITEMS, type PageKey } from "./nav";
import Bar from "./pages/Bar";
import Dashboard from "./pages/Dashboard";
import Kitchen from "./pages/Kitchen";
import Lodging from "./pages/Lodging";
import Reports from "./pages/Reports";
import Stock from "./pages/Stock";

/* The page component of every route in nav.ts. */
const PAGES: Record<PageKey, ComponentType> = {
  overview: Dashboard,
  lodging: Lodging,
  bar: Bar,
  kitchen: Kitchen,
  stock: Stock,
  reports: Reports,
};

/** Its own component, below the pages, so it runs once they are in place. */
function ScrollKeeper() {
  useScrollKeeper();

  return null;
}

function AppRoutes() {
  const { currentPeriod, error, refreshAnalytics } = useAnalytics();
  const isOnline = useOnlineStatus();

  // Opened offline with nothing loaded yet: a friendly card, no blank page.
  if (!currentPeriod && error && !isOnline) {
    return <OfflineCard onRetry={refreshAnalytics} />;
  }

  return (
    <Routes>
      {NAV_ITEMS.map((item) => {
        const Page = PAGES[item.page];

        return (
          <Route key={item.page} path={item.path} element={<Page />} />
        );
      })}

      {/* Unknown routes go to the Overview. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <DashboardLayout>
      <AppRoutes />
      <ScrollKeeper />
    </DashboardLayout>
  );
}
