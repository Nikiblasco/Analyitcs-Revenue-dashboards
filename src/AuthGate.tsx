import App from "./App";
import { AnalyticsProvider } from "./context/AnalyticsContext";
import { useAuth } from "./context/AuthContext";
import { StockProvider } from "./context/StockContext";
import Login from "./pages/Login";

/*
 * Without a token only the login screen is shown.
 * The data providers mount after login and unmount on
 * logout/expiry, which also drops the loaded data.
 */
export default function AuthGate() {
  const { token } = useAuth();

  if (!token) {
    return <Login />;
  }

  return (
    <AnalyticsProvider>
      <StockProvider>
        <App />
      </StockProvider>
    </AnalyticsProvider>
  );
}
