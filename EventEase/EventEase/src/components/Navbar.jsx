import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      {/* Logo */}
      <Link to={currentUser ? "/" : "/login"} className="navbar-logo" onClick={closeMenu}>
        <span className="logo-icon">🎟️</span>
        <span>
          Event<span className="logo-highlight">Ease</span>
        </span>
      </Link>

      {/* Navigation Links */}
      <div className={menuOpen ? "nav-links mobile-open" : "nav-links"}>
        {!currentUser ? (
          <>
            <NavLink to="/login" onClick={closeMenu} className={navLinkClass}>
              Login
            </NavLink>

            <NavLink to="/signup" onClick={closeMenu} className={navLinkClass}>
              Signup
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/" onClick={closeMenu} className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/events" onClick={closeMenu} className={navLinkClass}>
              Events
            </NavLink>

            <NavLink to="/my-bookings" onClick={closeMenu} className={navLinkClass}>
              My Bookings
            </NavLink>

            <NavLink to="/about" onClick={closeMenu} className={navLinkClass}>
              About
            </NavLink>

            <NavLink
              to="/manage-events"
              onClick={closeMenu}
              className={navLinkClass}
            >
              Manage Events
            </NavLink>

            <button
              type="button"
              className="nav-link"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>

      {/* Browse Events Button */}
      {currentUser && (
        <Link
          to="/events"
          className="navbar-ticket-btn"
          onClick={closeMenu}
        >
          Browse Events
        </Link>
      )}

      {/* Mobile Menu Button */}
      <button
        type="button"
        className="menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>
    </nav>
  );
}

export default Navbar;