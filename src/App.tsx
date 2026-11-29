import { useState } from "react";

import DashboardLayout from "./layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Kitchen from "./pages/Kitchen";
import Bar from "./pages/Bar"
import Lodging from "./pages/Lodging";
import Reports from "./pages/Reports";

import type { PageKey } from "./components/Sidebar";

function ComingSoon({ title }: { title: string }) {
  return (
    <main className="department-page">
      <section className="chart-card">
        <p className="chart-label">
          DEPARTMENT ANALYTICS
        </p>

        <h1>{title}</h1>

        <p>
          This section is still being developed.
        </p>
      </section>
    </main>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] =
    useState<PageKey>("overview");

  function renderPage() {
    switch (currentPage) {
      case "lodging":
        return <Lodging />;

      case "bar":
      return <Bar />;

      case "kitchen":
        return <Kitchen />;

      case "reports":
        return <Reports />;

      case "settings":
        return <ComingSoon title="Settings" />;

      case "overview":
      default:
        return <Dashboard />;
    }
  }

  return (
    <DashboardLayout
      currentPage={currentPage}
      onNavigate={setCurrentPage}
    >
      {renderPage()}
    </DashboardLayout>
  );
}