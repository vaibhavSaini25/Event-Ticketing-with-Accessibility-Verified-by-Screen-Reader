import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function MyBookings() {
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const loadBookings = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("eventEaseBookings") || "[]");
        const currentUser = JSON.parse(localStorage.getItem("eventease-current-user") || "null");
        const currentEmail = currentUser?.email?.trim?.().toLowerCase();
        const allBookings = Array.isArray(saved) ? saved : [];

        setBookings(currentEmail
          ? allBookings.filter((booking) =>
              booking?.customerEmail?.trim?.().toLowerCase() === currentEmail
            )
          : []);
      } catch (error) {
        console.error("Unable to load bookings:", error);
        setBookings([]);
      }
    };

    loadBookings();
    window.addEventListener("storage", loadBookings);
    window.addEventListener("eventease-bookings-updated", loadBookings);
    return () => {
      window.removeEventListener("storage", loadBookings);
      window.removeEventListener("eventease-bookings-updated", loadBookings);
    };
  }, []);

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <p>YOUR TICKETS</p>
        <h1>My Bookings</h1>
        <span>View all your booked events in one place.</span>
      </div>

      <div className="bookings-container">
        {bookings.length === 0 ? (
          <div className="no-bookings">
            <div className="empty-icon">🎟️</div>
            <h2>No Bookings Yet</h2>
            <p>You haven't booked any tickets with this account yet.</p>
            <Link to="/events">Explore Events</Link>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking, index) => {
              const seats = Array.isArray(booking.seats) ? booking.seats : [];
              return (
                <div className="booking-card" key={booking.bookingId || `${booking.eventId}-${index}`}>
                  <div className="booking-card-top">
                    <div>
                      <span className="booking-label">BOOKING ID</span>
                      <strong>{booking.bookingId || "Booking"}</strong>
                    </div>
                    <span className="confirmed-badge">✓ Confirmed</span>
                  </div>

                  <div className="booking-event">
                    <div className="event-icon">🎬</div>
                    <div>
                      <h2>{booking.eventTitle || booking.eventName || "Event"}</h2>
                      <p>{booking.venue || "Venue not provided"}</p>
                    </div>
                  </div>

                  <div className="booking-details">
                    <div><span>📅 Date</span><strong>{booking.date || "—"}</strong></div>
                    <div><span>🕐 Time</span><strong>{booking.time || "—"}</strong></div>
                    <div><span>💺 Seats</span><strong>{seats.length ? seats.join(", ") : "—"}</strong></div>
                    <div><span>🎟️ Tickets</span><strong>{booking.tickets ?? seats.length}</strong></div>
                  </div>

                  <div className="booking-card-bottom">
                    <div>
                      <span>Total Amount</span>
                      <strong>₹{booking.totalPrice ?? booking.total ?? 0}</strong>
                    </div>
                    <span className="payment-status">Booking Confirmed</span>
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
