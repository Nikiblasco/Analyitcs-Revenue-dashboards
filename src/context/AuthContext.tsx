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
 * The token lives in React state. Only when the user ticks "Keep me signed
 * in on this device" is { token, expiresAt } also saved in localStorage so
 * the session survives a reload. The password is never stored.
 */

const STORAGE_KEY = "nikis-analytics.session";

/* Every storage call is wrapped: Safari private mode and blocked storage throw. */
function readStoredSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as Session).token === "string" &&
      (parsed as Session).token !== "" &&
      typeof (parsed as Session).expiresAt === "number" &&
      (parsed as Session).expiresAt > Date.now() / 1000
    ) {
      return {
        token: (parsed as Session).token,
        expiresAt: (parsed as Session).expiresAt,
      };
    }
  } catch {
    // Unreadable or blocked storage: treat as signed out.
  }

  clearStoredSession();
  return null;
}

function writeStoredSession(session: Session) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        token: session.token,
        expiresAt: session.expiresAt,
      }),
    );
  } catch {
    // Storage unavailable: the session still works until the tab closes.
  }
}

function clearStoredSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}

type AuthContextValue = {
  token: string | null;
  /** Message to show on the login screen (e.g. session expired). */
  notice: string;
  login: (password: string, remember: boolean) => Promise<void>;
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
    useState<Session | null>(readStoredSession);

  const [notice, setNotice] = useState("");

  const login = useCallback(
    async (password: string, remember: boolean) => {
      const nextSession = await requestToken(
        password,
        remember,
      );

      if (remember) {
        writeStoredSession(nextSession);
      } else {
        clearStoredSession();
      }

      setNotice("");
      setSession(nextSession);
    },
    [],
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession(null);
    setNotice("");
  }, []);

  const expireSession = useCallback(() => {
    clearStoredSession();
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

    // setTimeout fires immediately for delays above 2^31-1 ms (~24.8 days),
    // so clamp; a token that long-lived still fails with 401 when it lapses.
    const timer = window.setTimeout(
      expireSession,
      Math.min(Math.max(msUntilExpiry, 0), 2_147_483_647),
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
