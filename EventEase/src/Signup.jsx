import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleSignup(e) {
    e.preventDefault();
    setError("");

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedName) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    try {
      const users = JSON.parse(localStorage.getItem("eventease-users") || "[]");
      if (!Array.isArray(users)) {
        setError("Saved account data is invalid. Clear the corrupted account data or contact support.");
        return;
      }

      if (users.some((user) => user?.email?.trim?.().toLowerCase() === normalizedEmail)) {
        setError("This email is already registered. Please log in.");
        return;
      }

      users.push({ name: normalizedName, email: normalizedEmail, password });
      localStorage.setItem("eventease-users", JSON.stringify(users));
      navigate("/login", { state: { signupSuccess: true } });
    } catch (err) {
      console.error("Signup error:", err);
      setError("Unable to save your account. Check browser storage settings and try again.");
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSignup}>
        <h2>Create Account</h2>
        <p>Join EventEase to explore events.</p>
        {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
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
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={8}
          required
        />
        <button type="submit">Sign Up</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}

export default Signup;
