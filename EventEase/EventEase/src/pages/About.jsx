import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api";

function About() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Fetch events from API
  const fetchEvents = useCallback(async (signal) => {
    try {
      const data = await getEvents({ signal });

      if (!Array.isArray(data)) {
        throw new Error("Invalid event data.");
      }

      if (!signal.aborted) {
        setEvents(data);
        setError("");
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal.aborted) {
        console.error("About page error:", err);
        setError("Unable to load event statistics. Please try again.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Load events when component mounts or retry is clicked
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      fetchEvents(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchEvents, retryCount]);

  // Retry API request
  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  };

  // Calculate statistics
  const totalEvents = events.length;

  const totalVenues = new Set(
    events.map((event) => event.venue).filter(Boolean)
  ).size;

  const averageRating = totalEvents
    ? (
        events.reduce(
          (total, event) => total + Number(event.rating || 0),
          0
        ) / totalEvents
      ).toFixed(1)
    : "0.0";

  return (
    <main className="about-page">

      {/* HERO SECTION */}

      <section className="about-hero">
        <p>ABOUT EVENTEASE</p>

        <h1>
          Making Event Booking
          <br />
          Simple & Exciting
        </h1>

        <span>
          Discover events, choose your seats,
          and book your tickets in just a few clicks.
        </span>

        <div className="hero-buttons">
          <Link to="/events" className="hero-primary-btn">
            Explore Events →
          </Link>
        </div>
      </section>

      {/* ABOUT CONTENT */}

      <section className="about-content">
        <div className="about-text">
          <span className="section-label">
            WHO WE ARE
          </span>

          <h2>
            Your gateway to unforgettable experiences.
          </h2>

          <p>
            EventEase is an online event ticket booking
            platform designed to make finding and booking
            events easier.
          </p>

          <p>
            From movies and concerts to sports and
            live performances, users can explore
            events, select their preferred seats,
            and confirm their booking online.
          </p>

          <p>
            Our goal is to provide a simple and
            convenient booking experience through
            an easy-to-use interface.
          </p>
        </div>

        {/* DYNAMIC STATISTICS */}

        <div className="about-stats">
          <div className="stat-box">
            <strong>
              {loading ? "..." : error ? "--" : `${totalEvents}+`}
            </strong>
            <span>Available Events</span>
          </div>

          <div className="stat-box">
            <strong>Easy</strong>
            <span>Online Booking</span>
          </div>

          <div className="stat-box">
            <strong>
              {loading ? "..." : error ? "--" : `${totalVenues}+`}
            </strong>
            <span>Event Venues</span>
          </div>

          <div className="stat-box">
            <strong>
              {loading ? "..." : error ? "--" : averageRating}
            </strong>
            <span>Average Rating</span>
          </div>
        </div>

        {error && (
          <div className="about-api-error" role="alert">
            <p>{error}</p>

            <button type="button" onClick={handleRetry}>
              Retry
            </button>
          </div>
        )}
      </section>

      {/* FEATURES */}

      <section className="about-features">
        <span className="section-label">
          WHY EVENTEASE
        </span>

        <h2>
          Everything you need to book an event.
        </h2>

        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon">🔎</div>
            <h3>Discover Events</h3>
            <p>
              Browse different events and find something you love.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">💺</div>
            <h3>Choose Your Seat</h3>
            <p>
              Select your preferred seat before confirming your ticket.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Quick Booking</h3>
            <p>
              Complete the booking process quickly and easily.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🎟️</div>
            <h3>Manage Tickets</h3>
            <p>
              View your previous bookings anytime from My Bookings.
            </p>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}

      <section className="home-cta">
        <div>
          <span>START YOUR NEXT EXPERIENCE</span>

          <h2>
            Discover something
            <br />
            worth remembering.
          </h2>

          <p>
            Explore available events and reserve your favourite seats.
          </p>
        </div>

        <Link to="/events" className="cta-button">
          Browse Events →
        </Link>
      </section>

    </main>
  );
}

export default About;