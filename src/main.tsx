import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import AuthGate from "./AuthGate";
import { AuthProvider } from "./context/AuthContext";

// Order matters: tokens first, then fonts, then the rest.
import "./styles/tokens.css";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/dm-sans";
import "./index.css";
import "./styles/globals.css";
import "./styles/shell.css";
import "./styles/overview.css";
import "./styles/pages.css";

createRoot(
  document.getElementById("root")!
).render(
  <StrictMode>
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  </StrictMode>
);
