import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../services/api";
import useDebounce from "../hooks/useDebounce";

function Events() {
  const [events, setEvents] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);

  const eventsPerPage = 6;
  const debouncedSearch = useDebounce(search, 500);

  // FETCH EVENTS FROM API

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEvents() {
      try {
        setLoading(true);
        setError("");

        const data = await getEvents({
          signal: controller.signal,
        });

        if (!Array.isArray(data)) {
          throw new Error("Invalid event data received.");
        }

        if (!controller.signal.aborted) {
          setEvents(data);
        }
      } catch (err) {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          console.error("Events API Error:", err);
          setError("Unable to load events. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEvents();

    return () => controller.abort();
  }, [retryCount]);

  // AVAILABLE CATEGORIES

  const categories = [
    "All",
    "Music",
    "Movies",
    "Sports",
    "Comedy",
    "Theatre",
  ];

  // SEARCH AND CATEGORY FILTER

  const filteredEvents = useMemo(() => {
    const searchText = debouncedSearch.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        String(event.title || "").toLowerCase().includes(searchText) ||
        String(event.category || "").toLowerCase().includes(searchText) ||
        String(event.venue || "").toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || event.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [events, debouncedSearch, category]);

  // SORT EVENTS

  const sortedEvents = useMemo(() => {
    const result = [...filteredEvents];

    switch (sortBy) {
      case "price-low":
        result.sort(
          (a, b) => Number(a.price || 0) - Number(b.price || 0)
        );
        break;

      case "price-high":
        result.sort(
          (a, b) => Number(b.price || 0) - Number(a.price || 0)
        );
        break;

      case "rating":
        result.sort(
          (a, b) => Number(b.rating || 0) - Number(a.rating || 0)
        );
        break;

      case "date":
        result.sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        );
        break;

      default:
        break;
    }

    return result;
  }, [filteredEvents, sortBy]);

  // PAGINATION

  const totalPages = Math.ceil(sortedEvents.length / eventsPerPage);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex = (safeCurrentPage - 1) * eventsPerPage;

  const currentEvents = sortedEvents.slice(
    startIndex,
    startIndex + eventsPerPage
  );

  // CLEAR FILTERS

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSortBy("default");
    setCurrentPage(1);
  };

  // RETRY API REQUEST

  const retryLoading = () => {
    setLoading(true);
    setError("");
    setRetryCount((previous) => previous + 1);
  };

  return (
    <main className="events-page">
      {/* HEADER SECTION */}

      <section className="events-header">
        <div>
          <span className="events-label">
            DISCOVER EVENTS
          </span>

          <h1>
            Find Your Next
            <br />
            <span>Experience.</span>
          </h1>

          <p>
            Explore amazing events and book
            your perfect seats.
          </p>
        </div>

        {/* SEARCH */}

        <div className="search-box">
          <span>🔍</span>

          <input
            type="search"
            placeholder="Search events, categories or venues..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Search events"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCurrentPage(1);
              }}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </section>

      {/* CATEGORY FILTER */}

      <section className="category-section">
        <div className="category-buttons">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={
                category === item
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => {
                setCategory(item);
                setCurrentPage(1);
              }}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      {/* EVENTS CONTENT */}

      <section className="events-content">
        {/* TITLE AND SORTING */}

        <div className="events-title-row">
          <div>
            <span className="small-heading">
              AVAILABLE NOW
            </span>

            <h2>Popular Events</h2>
          </div>

          <div>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Sort events"
            >
              <option value="default">Default Order</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="date">Earliest Date</option>
            </select>

            <span className="event-count">
              {loading ? "Loading..." : `${sortedEvents.length} Events`}
            </span>
          </div>
        </div>

        {/* LOADING STATE */}

        {loading ? (
          <div className="no-events" role="status">
            <h2>Loading Events...</h2>
            <p>Please wait while we fetch events.</p>
          </div>
        ) : error ? (
          /* ERROR STATE */

          <div className="no-events" role="alert">
            <div>⚠️</div>

            <h2>Something went wrong!</h2>

            <p>{error}</p>

            <button
              type="button"
              className="view-event-btn"
              onClick={retryLoading}
            >
              Retry ↻
            </button>
          </div>
        ) : sortedEvents.length === 0 ? (
          /* EMPTY STATE */

          <div className="no-events">
            <div>😕</div>

            <h2>No Events Found</h2>

            <p>Try another search or category.</p>

            <button
              type="button"
              className="view-event-btn"
              onClick={clearFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {/* EVENT CARDS */}

            <div className="event-grid">
              {currentEvents.map((event) => (
                <article
                  className="event-card"
                  key={event.id}
                >
                  <div className="event-image-wrapper">
                    <img
                      src={event.image}
                      alt={event.title || "Event"}
                      className="event-image"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                    <span className="event-category">
                      {event.category || "Event"}
                    </span>

                    <span className="event-rating">
                      ⭐ {event.rating || "N/A"}
                    </span>
                  </div>

                  <div className="event-card-content">
                    <h3>{event.title}</h3>

                    <div className="event-info">
                      <div>
                        📅 {event.date || "Date not available"}
                      </div>

                      <div>
                        🕐 {event.time || "Time not available"}
                      </div>

                      <div>
                        📍 {event.venue || "Venue not available"}
                      </div>
                    </div>

                    <div className="event-card-footer">
                      <div>
                        <span>Starting from</span>

                        <strong>
                          ₹{Number(event.price || 0).toLocaleString("en-IN")}
                        </strong>
                      </div>

                      <Link
                        to={`/events/${event.id}`}
                        className="view-event-btn"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  type="button"
                  className="category-btn"
                  disabled={safeCurrentPage === 1}
                  onClick={() =>
                    setCurrentPage((previous) => previous - 1)
                  }
                >
                  ← Previous
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={
                      safeCurrentPage === page
                        ? "category-btn active"
                        : "category-btn"
                    }
                    onClick={() => setCurrentPage(page)}
                    aria-current={
                      safeCurrentPage === page ? "page" : undefined
                    }
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  className="category-btn"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((previous) => previous + 1)
                  }
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default Events;