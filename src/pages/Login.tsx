import { useState, type FormEvent } from "react";

import { LoginError, logLoginDebug } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, notice } = useAuth();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!password || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      await login(password, remember);
    } catch (loginError) {
      if (!(loginError instanceof LoginError)) {
        logLoginDebug("Unexpected login error", loginError);
      }
      setError(
        loginError instanceof LoginError
          ? loginError.message
          : "Something went wrong while logging in. Please try again.",
      );
      setIsSubmitting(false);
    } finally {
      setPassword("");
    }
  }

  const message = error || notice;

  return (
    <main className="login-page">
      <form
        className="login-card"
        onSubmit={handleSubmit}
      >
        <p className="login-brand">
          NIKI&apos;S ANALYTICS
        </p>

        <h1>Log in</h1>

        <label
          className="login-label"
          htmlFor="login-password"
        >
          Admin password
        </label>

        <input
          id="login-password"
          className="login-input"
          type="password"
          autoComplete="current-password"
          autoFocus
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          disabled={isSubmitting}
          aria-invalid={Boolean(error)}
          aria-describedby={
            message ? "login-message" : undefined
          }
        />

        <label className="login-label">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) =>
              setRemember(event.target.checked)
            }
            disabled={isSubmitting}
          />{" "}
          Keep me signed in on this device
        </label>

        {message && (
          <p
            id="login-message"
            className={
              error
                ? "login-message login-message--error"
                : "login-message"
            }
            role="alert"
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          className="login-button"
          disabled={!password || isSubmitting}
        >
          {isSubmitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </main>
  );
}
