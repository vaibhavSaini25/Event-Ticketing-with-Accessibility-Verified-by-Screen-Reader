
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  function handleSignup(e) {
    e.preventDefault();

    // Get existing registered users
    const users = JSON.parse(
      localStorage.getItem("eventease-users") || "[]"
    );

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check if email is already registered
    const existingUser = users.some(
      (user) =>
        user.email?.trim().toLowerCase() === normalizedEmail
    );

    if (existingUser) {
      alert("This email is already registered. Please log in.");
      return;
    }

    // Save the new user
    users.push({
      name: name.trim(),
      email: normalizedEmail,
      password: password,
    });

    localStorage.setItem(
      "eventease-users",
      JSON.stringify(users)
    );

    alert("Signup successful! Please log in.");
    navigate("/login");
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSignup}>
        <h2>Create Account</h2>
        <p>Join EventEase to explore events.</p>

        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button type="submit">Sign Up</button>

        <p>
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;