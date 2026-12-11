import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

const BOOKINGS_KEY = "eventEaseBookings";

function MyBookings() {
  const { currentUser } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  const currentEmail = String(currentUser?.email || "")
    .trim()
    .toLowerCase();

  // LOAD USER BOOKINGS

  const loadBookings = useCallback(() => {
    try {
      setError("");

      const saved = JSON.parse(
        localStorage.getItem(BOOKINGS_KEY) || "[]"
      );

      if (!Array.isArray(saved)) {
        throw new Error("Invalid booking data.");
      }

      const userBookings = currentEmail
        ? saved.filter(
            (booking) =>
              String(booking?.customerEmail || "")
                .trim()
                .toLowerCase() === currentEmail
          )
        : [];

      userBookings.sort(
        (a, b) =>
          new Date(b.bookingDate || 0) -
          new Date(a.bookingDate || 0)
      );

      setBookings(userBookings);
    } catch (err) {
      console.error("Unable to load bookings:", err);
      setBookings([]);
      setError("Unable to load bookings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentEmail]);

  // LOAD BOOKINGS AND LISTEN FOR UPDATES

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadBookings();
    }, 0);

    window.addEventListener("storage", loadBookings);

    window.addEventListener(
      "eventease-bookings-updated",
      loadBookings
    );

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener("storage", loadBookings);

      window.removeEventListener(
        "eventease-bookings-updated",
        loadBookings
      );
    };
  }, [loadBookings]);

  // CANCEL BOOKING

  const handleCancelBooking = (bookingId) => {
    if (!bookingId || !currentEmail) {
      setError("Unable to identify this booking.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");

      const allBookings = JSON.parse(
        localStorage.getItem(BOOKINGS_KEY) || "[]"
      );

      if (!Array.isArray(allBookings)) {
        throw new Error("Invalid booking data.");
      }

      const bookingExists = allBookings.some(
        (booking) =>
          String(booking.bookingId) === String(bookingId) &&
          String(booking?.customerEmail || "")
            .trim()
            .toLowerCase() === currentEmail
      );

      if (!bookingExists) {
        throw new Error("Booking not found.");
      }

      const updatedBookings = allBookings.filter(
        (booking) =>
          !(
            String(booking.bookingId) === String(bookingId) &&
            String(booking?.customerEmail || "")
              .trim()
              .toLowerCase() === currentEmail
          )
      );

      localStorage.setItem(
        BOOKINGS_KEY,
        JSON.stringify(updatedBookings)
      );

      setBookings((previousBookings) =>
        previousBookings.filter(
          (booking) =>
            String(booking.bookingId) !== String(bookingId)
        )
      );

      window.dispatchEvent(
        new Event("eventease-bookings-updated")
      );
    } catch (err) {
      console.error("Cancellation error:", err);

      setError(
        err.message === "Booking not found."
          ? "This booking could not be found."
          : "Unable to cancel booking. Please try again."
      );

      loadBookings();
    } finally {
      setCancellingId(null);
    }
  };

  // FORMAT PRICE

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  // LOADING

  if (loading) {
    return (
      <div className="bookings-page">
        <div className="bookings-header">
          <p>YOUR TICKETS</p>
          <h1>My Bookings</h1>
          <span>Loading your bookings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bookings-page">
      {/* HEADER */}

      <div className="bookings-header">
        <p>YOUR TICKETS</p>

        <h1>My Bookings</h1>

        <span>
          View all your booked events in one place.
        </span>
      </div>

      <div className="bookings-container">
        {/* ERROR */}

        {error && (
          <div className="management-error" role="alert">
            <span>{error}</span>

            <button
              type="button"
              onClick={loadBookings}
            >
              Retry
            </button>
          </div>
        )}

        {/* EMPTY STATE */}

        {bookings.length === 0 ? (
          <div className="no-bookings">
            <div className="empty-icon">🎟️</div>

            <h2>No Bookings Yet</h2>

            <p>
              You haven't booked any tickets with this account yet.
            </p>

            <Link to="/events">
              Explore Events
            </Link>
          </div>
        ) : (
          /* BOOKING LIST */

          <div className="booking-list">
            {bookings.map((booking, index) => {
              const seats = Array.isArray(booking.seats)
                ? booking.seats
                : [];

              const bookingKey =
                booking.bookingId ||
                `${booking.eventId}-${index}`;

              return (
                <div
                  className="booking-card"
                  key={bookingKey}
                >
                  {/* BOOKING HEADER */}

                  <div className="booking-card-top">
                    <div>
                      <span className="booking-label">
                        BOOKING ID
                      </span>

                      <strong>
                        {booking.bookingId || "Booking"}
                      </strong>
                    </div>

                    <span className="confirmed-badge">
                      ✓ Confirmed
                    </span>
                  </div>

                  {/* EVENT INFORMATION */}

                  <div className="booking-event">
                    <div className="event-icon">
                      🎬
                    </div>

                    <div>
                      <h2>
                        {booking.eventTitle ||
                          booking.eventName ||
                          "Event"}
                      </h2>

                      <p>
                        {booking.venue || "Venue not provided"}
                      </p>
                    </div>
                  </div>

                  {/* BOOKING DETAILS */}

                  <div className="booking-details">
                    <div>
                      <span>📅 Date</span>
                      <strong>{booking.date || "—"}</strong>
                    </div>

                    <div>
                      <span>🕐 Time</span>
                      <strong>{booking.time || "—"}</strong>
                    </div>

                    <div>
                      <span>💺 Seats</span>
                      <strong>
                        {seats.length
                          ? seats.join(", ")
                          : "—"}
                      </strong>
                    </div>

                    <div>
                      <span>🎟️ Tickets</span>
                      <strong>
                        {booking.tickets ?? seats.length}
                      </strong>
                    </div>
                  </div>

                  {/* PAYMENT INFORMATION */}

                  <div className="booking-card-bottom">
                    <div>
                      <span>Total Amount</span>

                      <strong>
                        ₹
                        {formatPrice(
                          booking.totalPrice ?? booking.total
                        )}
                      </strong>
                    </div>

                    <span className="payment-status">
                      Booking Confirmed
                    </span>
                  </div>

                  {/* CANCELLATION */}

                  <div className="booking-actions">
                    <button
                      type="button"
                      className="delete-event-btn"
                      onClick={() =>
                        handleCancelBooking(booking.bookingId)
                      }
                      disabled={
                        cancellingId !== null ||
                        !booking.bookingId
                      }
                    >
                      {String(cancellingId) ===
                      String(booking.bookingId)
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;