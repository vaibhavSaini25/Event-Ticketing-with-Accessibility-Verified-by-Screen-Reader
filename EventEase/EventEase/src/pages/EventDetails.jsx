import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEventById } from "../services/api";

function EventDetails() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [imageError, setImageError] = useState(false);

  // FETCH EVENT DETAILS

  const fetchEvent = useCallback(async (signal) => {
    try {
      const selectedEvent = await getEventById(id, { signal });

      if (
        !selectedEvent ||
        typeof selectedEvent !== "object" ||
        !selectedEvent.id
      ) {
        throw new Error("Invalid event data.");
      }

      if (!signal.aborted) {
        setEvent(selectedEvent);
        setError("");
        setImageError(false);
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal.aborted) {
        console.error("Event Details API Error:", err);

        setEvent(null);

        setError(
          err.message === "Event not found"
            ? "This event does not exist or may have been removed."
            : "Unable to load event details. Please try again."
        );
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [id]);

  // API EFFECT

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      fetchEvent(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchEvent, retryCount]);

  // RETRY

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setEvent(null);
    setImageError(false);
    setRetryCount((previous) => previous + 1);
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="not-found" role="status">
        <h2>Loading Event Details...</h2>
        <p>Please wait while we fetch event information.</p>
      </div>
    );
  }

  // ERROR STATE

  if (error) {
    return (
      <div className="not-found" role="alert">
        <h2>Something Went Wrong!</h2>

        <p>{error}</p>

        <button
          type="button"
          onClick={handleRetry}
          className="select-seat-btn"
        >
          Retry ↻
        </button>

        <br />
        <br />

        <Link to="/events">
          Back to Events
        </Link>
      </div>
    );
  }

  // NOT FOUND STATE

  if (!event) {
    return (
      <div className="not-found">
        <h2>Event Not Found</h2>

        <p>This event may have been removed.</p>

        <Link to="/events">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <main className="details-page">

      {/* EVENT IMAGE */}

      <div className="details-image-container">
        {!imageError && event.image ? (
          <img
            src={event.image}
            alt={event.title || "Event"}
            className="details-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="details-image-placeholder">
            <span>🎟️</span>
            <p>Event Image Unavailable</p>
          </div>
        )}
      </div>

      {/* EVENT INFORMATION */}

      <div className="details-content">
        <span className="details-category">
          {event.category || "Event"}
        </span>

        <h1>{event.title || "Untitled Event"}</h1>

        <div className="details-rating">
          ⭐ {event.rating ?? "Not rated"} / 5
        </div>

        <p className="details-description">
          {event.description ||
            "No description available for this event."}
        </p>

        {/* EVENT DETAILS */}

        <div className="details-info">
          <div className="info-box">
            <span>📅</span>

            <div>
              <small>Date</small>
              <strong>{event.date || "Not available"}</strong>
            </div>
          </div>

          <div className="info-box">
            <span>🕐</span>

            <div>
              <small>Time</small>
              <strong>{event.time || "Not available"}</strong>
            </div>
          </div>

          <div className="info-box">
            <span>📍</span>

            <div>
              <small>Venue</small>
              <strong>{event.venue || "Not available"}</strong>
            </div>
          </div>
        </div>

        {/* BOOKING SECTION */}

        <div className="booking-box">
          <div>
            <p>Ticket Price</p>

            <h2>
              ₹{Number(event.price || 0).toLocaleString("en-IN")}
            </h2>
          </div>

          <Link
            to={`/events/${event.id}/seats`}
            className="select-seat-btn"
          >
            Select Seats →
          </Link>
        </div>

        {/* BACK BUTTON */}

        <Link to="/events" className="back-to-events">
          ← Back to Events
        </Link>
      </div>
    </main>
  );
}

export default EventDetails;