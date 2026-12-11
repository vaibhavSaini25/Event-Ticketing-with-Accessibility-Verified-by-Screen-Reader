import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api";

function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // FETCH EVENTS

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
        console.error("Home events error:", err);
        setError("Unable to load events. Please try again.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // API EFFECT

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

  // RETRY

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRetryCount((count) => count + 1);
  };

  // FEATURED EVENTS

  const featuredEvents = events.slice(0, 3);

  // STATISTICS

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

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  return (
    <main className="home-page">

      {/* HERO SECTION */}

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">
            YOUR NEXT EXPERIENCE AWAITS
          </span>

          <h1>
            Discover.
            <br />
            <span>Experience.</span>
            <br />
            Remember.
          </h1>

          <p>
            Find the best events around you, choose your
            perfect seat, and book your tickets with ease.
          </p>

          <div className="hero-buttons">
            <Link to="/events" className="hero-primary-btn">
              Explore Events →
            </Link>

            <Link to="/about" className="hero-secondary-btn">
              Learn More
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="floating-card card-one">
            🎵
            <div>
              <strong>Live Music</strong>
              <span>Feel the energy</span>
            </div>
          </div>

          <div className="hero-ticket">
            <div className="ticket-top">
              <span>EVENTEASE</span>
              <span>🎟️</span>
            </div>

            <div className="ticket-main">
              <small>FEATURED EVENT</small>
              <h2>
                Your Next
                <br />
                Great Memory
              </h2>
              <p>Book your experience today.</p>
            </div>

            <div className="ticket-line"></div>

            <div className="ticket-bottom">
              <span>EVENTEASE</span>
              <span>2026</span>
            </div>
          </div>

          <div className="floating-card card-two">
            ⭐
            <div>
              <strong>Top Rated</strong>
              <span>{averageRating} / 5 rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <section className="home-stats">
        <div>
          <strong>{totalEvents}+</strong>
          <span>Available Events</span>
        </div>

        <div>
          <strong>Easy</strong>
          <span>Online Booking</span>
        </div>

        <div>
          <strong>{totalVenues}+</strong>
          <span>Venues</span>
        </div>

        <div>
          <strong>{averageRating}</strong>
          <span>Average Rating</span>
        </div>
      </section>

      {/* FEATURED EVENTS */}

      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span>DON'T MISS OUT</span>
            <h2>Featured Events</h2>
          </div>

          <Link to="/events">
            View All Events →
          </Link>
        </div>

        {loading && (
          <div className="events-loading">
            <p>Loading featured events...</p>
          </div>
        )}

        {!loading && error && (
          <div className="events-error" role="alert">
            <p>{error}</p>

            <button type="button" onClick={handleRetry}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && featuredEvents.length === 0 && (
          <div className="events-empty">
            <h3>No Events Available</h3>
            <p>New events will appear here soon.</p>
          </div>
        )}

        {!loading && !error && featuredEvents.length > 0 && (
          <div className="featured-grid">
            {featuredEvents.map((event) => (
              <article className="featured-card" key={event.id}>
                <div className="featured-image">
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="featured-image-placeholder">
                      🎟️
                    </div>
                  )}

                  <span>
                    ⭐ {event.rating ?? "N/A"}
                  </span>
                </div>

                <div className="featured-content">
                  <small>{event.category}</small>

                  <h3>{event.title}</h3>

                  <p>📅 {event.date || "Date to be announced"}</p>

                  <div>
                    <strong>
                      ₹{formatPrice(event.price)}
                    </strong>

                    <Link to={`/events/${event.id}`}>
                      View →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CATEGORIES */}

      <section className="categories-section">
        <div className="section-heading">
          <div>
            <span>EXPLORE BY TYPE</span>
            <h2>What Are You Into?</h2>
          </div>
        </div>

        <div className="category-grid">
          <Link to="/events" className="home-category music">
            <span>🎵</span>
            <h3>Music</h3>
            <p>Concerts & live shows</p>
          </Link>

          <Link to="/events" className="home-category movie">
            <span>🎬</span>
            <h3>Movies</h3>
            <p>Big screen experiences</p>
          </Link>

          <Link to="/events" className="home-category sports">
            <span>🏆</span>
            <h3>Sports</h3>
            <p>Feel the competition</p>
          </Link>

          <Link to="/events" className="home-category comedy">
            <span>😂</span>
            <h3>Comedy</h3>
            <p>Laugh out loud</p>
          </Link>
        </div>
      </section>

      {/* CALL TO ACTION */}

      <section className="home-cta">
        <div>
          <span>READY FOR YOUR NEXT EXPERIENCE?</span>

          <h2>
            Your perfect event
            <br />
            is waiting.
          </h2>

          <p>
            Explore our collection of events
            and book your seats today.
          </p>
        </div>

        <Link to="/events" className="cta-button">
          Browse All Events →
        </Link>
      </section>

    </main>
  );
}

export default Home;