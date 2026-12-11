import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";

function BookingConfirmation() {
  const { bookingId } = useParams();
  const { currentUser } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadBooking = () => {
      try {
        setLoading(true);

        const savedBookings = JSON.parse(
          localStorage.getItem("eventEaseBookings") || "[]"
        );

        if (!Array.isArray(savedBookings)) {
          throw new Error("Invalid booking data.");
        }

        const userEmail = currentUser?.email?.trim().toLowerCase();

        const foundBooking = savedBookings.find(
          (item) =>
            String(item.bookingId) === String(bookingId) &&
            item.customerEmail?.trim().toLowerCase() === userEmail
        );

        if (isMounted) {
          setBooking(foundBooking || null);
        }
      } catch (error) {
        console.error("Booking retrieval error:", error);

        if (isMounted) {
          setBooking(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadBooking();

    return () => {
      isMounted = false;
    };
  }, [bookingId, currentUser]);

  if (loading) {
    return (
      <div className="confirmation-page">
        <div className="confirmation-card">
          <h2>Loading Booking Details...</h2>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="confirmation-page">
        <div className="confirmation-card">
          <div className="success-icon">!</div>

          <h2>Booking Not Found</h2>

          <p>
            We couldn't find this booking in your account.
          </p>

          <Link
            to="/my-bookings"
            className="primary-confirmation-btn"
          >
            View My Bookings
          </Link>

          <Link
            to="/events"
            className="secondary-confirmation-btn"
          >
            Explore Events
          </Link>
        </div>
      </div>
    );
  }

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const seats = Array.isArray(booking.seats)
    ? booking.seats.join(", ")
    : "N/A";

  return (
    <div className="confirmation-page">
      <div className="confirmation-card">

        {/* SUCCESS ICON */}

        <div className="success-icon">✓</div>

        <span className="success-label">
          BOOKING CONFIRMED
        </span>

        <h1>You're All Set!</h1>

        <p>
          Your event ticket has been successfully booked.
        </p>

        {/* BOOKING ID */}

        <div className="booking-id">
          <span>Booking ID</span>
          <strong>{booking.bookingId}</strong>
        </div>

        {/* BOOKING DETAILS */}

        <div className="confirmation-details">

          <div>
            <span>Event</span>
            <strong>{booking.eventTitle || "N/A"}</strong>
          </div>

          <div>
            <span>Date</span>
            <strong>{booking.date || "N/A"}</strong>
          </div>

          <div>
            <span>Time</span>
            <strong>{booking.time || "N/A"}</strong>
          </div>

          <div>
            <span>Venue</span>
            <strong>{booking.venue || "N/A"}</strong>
          </div>

          <div>
            <span>Customer</span>
            <strong>{booking.customerName || "N/A"}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{booking.customerEmail || "N/A"}</strong>
          </div>

          <div>
            <span>Phone</span>
            <strong>{booking.customerPhone || "N/A"}</strong>
          </div>

          <div>
            <span>Seats</span>
            <strong>{seats}</strong>
          </div>

          <div>
            <span>Total Tickets</span>
            <strong>{booking.tickets || booking.seats?.length || 0}</strong>
          </div>

          <div>
            <span>Booking Status</span>
            <strong className="booking-status">
              {booking.status || "Confirmed"}
            </strong>
          </div>

          <div>
            <span>Total Amount</span>
            <strong>
              ₹{formatPrice(booking.totalPrice)}
            </strong>
          </div>

        </div>

        {/* CONFIRMATION BUTTONS */}

        <div className="confirmation-buttons">

          <Link
            to="/my-bookings"
            className="primary-confirmation-btn"
          >
            View My Bookings
          </Link>

          <Link
            to="/events"
            className="secondary-confirmation-btn"
          >
            Explore More Events
          </Link>

        </div>

      </div>
    </div>
  );
}

export default BookingConfirmation;