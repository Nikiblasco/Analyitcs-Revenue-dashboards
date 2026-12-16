import App from "./App";
import { AnalyticsProvider } from "./context/AnalyticsContext";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";

/*
 * Without a token only the login screen is shown.
 * AnalyticsProvider mounts after login and unmounts on
 * logout/expiry, which also drops the loaded data.
 */
export default function AuthGate() {
  const { token } = useAuth();

  if (!token) {
    return <Login />;
  }

  return (
    <AnalyticsProvider>
      <App />
    </AnalyticsProvider>
  );
}
