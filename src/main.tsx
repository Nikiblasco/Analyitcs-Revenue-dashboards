import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";
import { AnalyticsProvider } from "./context/AnalyticsContext";

import "./index.css";
import "./styles/globals.css";

createRoot(
  document.getElementById("root")!
).render(
  <StrictMode>
    <AnalyticsProvider>
      <App />
    </AnalyticsProvider>
  </StrictMode>
);