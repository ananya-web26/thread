import { useState, type FormEvent } from "react";
import { getApiErrorMessage, login, register } from "../api/auth";
import type { AuthUser } from "../types/auth";

interface AuthScreenProps {
  initialError: string;
  onAuthenticated: (user: AuthUser) => void;
}

export function AuthScreen({ initialError, onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      const user =
        mode === "register"
          ? await register(email, password)
          : await login(email, password);
      onAuthenticated(user);
    } catch (submitError: unknown) {
      setError(
        getApiErrorMessage(
          submitError,
          "Could not connect to Thread. Check that the server is running."
        )
      );
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
  }

  return (
    <main className="auth-page">
      <a className="brand auth-brand" href="/" aria-label="Thread home">
        <span className="brand-mark" aria-hidden="true">t</span>
        <span className="brand-copy">
          <strong>thread</strong>
          <small>PERSONAL KNOWLEDGE GARDEN</small>
        </span>
      </a>

      <section className="auth-card" aria-labelledby="auth-heading">
        <p className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</p>
        <h1 id="auth-heading">
          {mode === "login" ? "Sign in to Thread" : "Create your account"}
        </h1>
        <p className="auth-description">
          {mode === "login"
            ? "Pick up where your ideas left off."
            : "Your notes will be private to your account."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="you@example.com"
            required
          />
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={8}
            maxLength={72}
            placeholder="At least 8 characters"
            required
          />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? "New to Thread?" : "Already have an account?"}
          <button
            type="button"
            onClick={() => changeMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login" ? "Create an account" : "Sign in"}
          </button>
        </p>
        {mode === "register" && (
          <p className="auth-note">
            Your existing local notes will be assigned to the first account you create.
          </p>
        )}
      </section>
    </main>
  );
}
