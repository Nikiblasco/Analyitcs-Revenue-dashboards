import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  requestToken,
  type Session,
} from "../api/auth";

/*
 * The analytics token lives in React state only.
 * It is never written to localStorage, sessionStorage or cookies,
 * so it disappears when the tab is closed or reloaded.
 */

type AuthContextValue = {
  token: string | null;
  /** Message to show on the login screen (e.g. session expired). */
  notice: string;
  login: (password: string) => Promise<void>;
  logout: () => void;
  expireSession: () => void;
};

const SESSION_EXPIRED_MESSAGE =
  "Session expired, please log in.";

const AuthContext =
  createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] =
    useState<Session | null>(null);

  const [notice, setNotice] = useState("");

  const login = useCallback(
    async (password: string) => {
      const nextSession =
        await requestToken(password);

      setNotice("");
      setSession(nextSession);
    },
    [],
  );

  const logout = useCallback(() => {
    setSession(null);
    setNotice("");
  }, []);

  const expireSession = useCallback(() => {
    setSession(null);
    setNotice(SESSION_EXPIRED_MESSAGE);
  }, []);

  /*
   * Return to the login screen as soon as the
   * token's lifetime ends, rather than waiting
   * for the next request to fail with 401.
   */
  useEffect(() => {
    if (!session) {
      return;
    }

    const msUntilExpiry =
      session.expiresAt * 1000 - Date.now();

    const timer = window.setTimeout(
      expireSession,
      Math.max(msUntilExpiry, 0),
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [session, expireSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      token: session?.token ?? null,
      notice,
      login,
      logout,
      expireSession,
    }),
    [session, notice, login, logout, expireSession],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider.",
    );
  }

  return context;
}
