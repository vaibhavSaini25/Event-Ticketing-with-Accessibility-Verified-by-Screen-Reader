import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/useAuth.js";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const users = JSON.parse(
        localStorage.getItem("eventease-users") || "[]"
      );

      if (!Array.isArray(users)) {
        setError("Saved account data is invalid. Please sign up again.");
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();

      const user = users.find(
        (u) =>
          typeof u?.email === "string" &&
          u.email.trim().toLowerCase() === normalizedEmail &&
          u.password === password
      );

      if (!user) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      login({
        name: user.name || "",
        email: normalizedEmail,
      });

      const requestedPath = location.state?.from?.pathname;

      const destination =
        requestedPath &&
        requestedPath !== "/login" &&
        requestedPath !== "/signup"
          ? requestedPath
          : "/";

      navigate(destination, { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2>Welcome Back</h2>

        <p>Login to your EventEase account.</p>

        {error && (
          <p role="alert" style={{ color: "red" }}>
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;