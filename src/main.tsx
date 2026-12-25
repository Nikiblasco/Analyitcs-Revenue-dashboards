import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";

import AuthGate from "./AuthGate";
import { AuthProvider } from "./context/AuthContext";
import { startWhatsNew } from "./lib/whatsNewSeen";
import { registerPwa } from "./pwa";
import { startTextScale } from "./textScale";
import { startTheme } from "./theme";

// Order matters: tokens first, then fonts, then the rest.
import "./styles/tokens.css";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/dm-sans";
import "./index.css";
import "./styles/globals.css";
import "./styles/shell.css";
import "./styles/overview.css";
import "./styles/pages.css";
import "./styles/stock.css";

startTheme();
startTextScale();
// Before the login page: it looks at what earlier versions saved.
startWhatsNew();

createRoot(
  document.getElementById("root")!
).render(
  <StrictMode>
    <AuthProvider>
      <HashRouter>
        <AuthGate />
      </HashRouter>
    </AuthProvider>
  </StrictMode>
);

registerPwa();
