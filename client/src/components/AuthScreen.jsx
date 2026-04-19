import { useState } from "react";

const initialRegisterForm = {
  username: "",
  email: "",
  password: "",
  confirmPassword: ""
};

const initialLoginForm = {
  username: "",
  password: ""
};

export function AuthScreen({ onSubmit, loading, message }) {
  const [mode, setMode] = useState("login");
  const [registerForm, setRegisterForm] = useState(initialRegisterForm);
  const [loginForm, setLoginForm] = useState(initialLoginForm);

  function handleRegisterChange(event) {
    const { name, value } = event.target;
    setRegisterForm((current) => ({ ...current, [name]: value }));
  }

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = mode === "register" ? registerForm : loginForm;
    await onSubmit(mode, payload);
  }

  return (
    <div className="auth-shell">
      <div className="auth-backdrop auth-backdrop-one" />
      <div className="auth-backdrop auth-backdrop-two" />

      <section className="auth-card">
        <div className="auth-copy">
          <p className="eyebrow">Music Recommender</p>
          <h1>Sonique AI</h1>
          <p className="auth-lead">
            Create an account to keep your own playlist, favorites, recent plays,
            and recommendation vibe saved in MongoDB.
          </p>

          <div className="auth-tab-row" role="tablist" aria-label="Authentication">
            <button
              className={`chip ${mode === "login" ? "chip-active" : ""}`}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={`chip ${mode === "register" ? "chip-active" : ""}`}
              onClick={() => setMode("register")}
              type="button"
            >
              Register
            </button>
          </div>
        </div>

        <form className="auth-form glass-panel" onSubmit={handleSubmit}>
          <div>
            <p className="eyebrow">{mode === "register" ? "Register" : "Login"}</p>
            <h2>{mode === "register" ? "Create your account" : "Welcome back"}</h2>
            <p className="section-copy">
              {mode === "register"
                ? "Register with username, email, password, and confirm password."
                : "Login with your username and password."}
            </p>
          </div>

          {mode === "register" ? (
            <>
              <label>
                Username
                <input
                  name="username"
                  value={registerForm.username}
                  onChange={handleRegisterChange}
                  placeholder="Enter a username"
                  autoComplete="username"
                  required
                />
              </label>
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />
              </label>
              <label>
                Confirm password
                <input
                  name="confirmPassword"
                  type="password"
                  value={registerForm.confirmPassword}
                  onChange={handleRegisterChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                />
              </label>
            </>
          ) : (
            <>
              <label>
                Username
                <input
                  name="username"
                  value={loginForm.username}
                  onChange={handleLoginChange}
                  placeholder="Enter your username"
                  autoComplete="username"
                  required
                />
              </label>
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </label>
            </>
          )}

          <button className="primary-button auth-submit" disabled={loading} type="submit">
            {loading
              ? "Please wait..."
              : mode === "register"
                ? "Create account"
                : "Login"}
          </button>

          <p className="auth-message">{message}</p>
        </form>
      </section>
    </div>
  );
}
