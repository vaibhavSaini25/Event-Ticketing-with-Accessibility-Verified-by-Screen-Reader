import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function Navbar() {

  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("eventease-current-user") || "null");
    } catch {
      return null;
    }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => {
      try {
        setCurrentUser(JSON.parse(localStorage.getItem("eventease-current-user") || "null"));
      } catch {
        setCurrentUser(null);
      }
    };
    window.addEventListener("eventease-auth-changed", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("eventease-auth-changed", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("eventease-current-user");
    setCurrentUser(null);
    window.dispatchEvent(new Event("eventease-auth-changed"));
    setMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">

      {/* Logo */}

      <Link
        to="/"
        className="navbar-logo"
        onClick={closeMenu}
      >
        <span className="logo-icon">🎟️</span>

        <span>
          Event<span className="logo-highlight">Ease</span>
        </span>
      </Link>


      {/* Desktop Navigation */}

      <div
        className={
          menuOpen
            ? "nav-links mobile-open"
            : "nav-links"
        }
      >

        {!currentUser ? (
          <>
            <NavLink to="/login" onClick={closeMenu} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Login
            </NavLink>
            <NavLink to="/signup" onClick={closeMenu} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
              Signup
            </NavLink>
          </>
        ) : (
          <button type="button" className="nav-link" onClick={handleLogout}>
            Logout
          </button>
        )}


        <NavLink
          to="/"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Home
        </NavLink>


        <NavLink
          to="/events"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Events
        </NavLink>


        <NavLink
          to="/my-bookings"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          My Bookings
        </NavLink>


        <NavLink
          to="/about"
          onClick={closeMenu}
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          About
        </NavLink>

      </div>


      {/* Ticket Button */}

      <Link
        to="/events"
        className="navbar-ticket-btn"
      >
        Browse Events
      </Link>


      {/* Mobile Menu Button */}

      <button
        className="menu-button"
        onClick={() =>
          setMenuOpen(!menuOpen)
        }
        aria-label="Toggle navigation menu"
      >
        {menuOpen ? "✕" : "☰"}
      </button>

    </nav>
  );
}

export default Navbar;