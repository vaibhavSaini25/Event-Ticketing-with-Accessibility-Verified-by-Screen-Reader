import { useCallback, useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { getEventById } from "../services/api";
import { useAuth } from "../context/useAuth";

const BOOKINGS_KEY = "eventEaseBookings";

const RESERVED_SEATS = [
  "A3", "A7", "B2", "B6",
  "C4", "D1", "D7", "E5",
];

function Checkout() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { currentUser } = useAuth();

  const selectedSeats = Array.isArray(location.state?.selectedSeats)
    ? [...new Set(location.state.selectedSeats)]
    : [];

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  // FETCH EVENT DETAILS

  const fetchEvent = useCallback(async (signal) => {
    try {
      const data = await getEventById(id, { signal });

      if (!data || typeof data !== "object" || !data.id) {
        throw new Error("Invalid event data.");
      }

      if (!signal.aborted) {
        setEvent(data);
        setError("");
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal.aborted) {
        console.error("Checkout API Error:", err);

        setEvent(null);
        setError("Unable to load event details. Please try again.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [id]);

  // LOAD EVENT DETAILS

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
    setRetryCount((previous) => previous + 1);
  };

  // TOTAL PRICE

  const totalPrice = selectedSeats.length * Number(event?.price || 0);

  // CONFIRM BOOKING

  const handleBooking = (e) => {
    e.preventDefault();

    if (submitting) return;

    setBookingError("");

    const normalizedName = name.trim();
    const normalizedPhone = phone.trim();
    const accountEmail = String(currentUser?.email || "")
      .trim()
      .toLowerCase();

    if (!normalizedName || normalizedName.length > 80) {
      setBookingError("Please enter a valid full name.");
      return;
    }

    if (!/^[0-9]{10}$/.test(normalizedPhone)) {
      setBookingError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!accountEmail) {
      navigate("/login", {
        state: { from: location },
      });
      return;
    }

    if (selectedSeats.length === 0) {
      setBookingError("Please select at least one seat.");
      return;
    }

    const validSeats = selectedSeats.every((seat) =>
      /^[A-E][1-8]$/.test(seat)
    );

    if (!validSeats) {
      setBookingError("Invalid seat selection. Please select again.");
      return;
    }

    if (!event?.id) {
      setBookingError("Event information is unavailable.");
      return;
    }

    if (!Number.isFinite(Number(event.price)) || Number(event.price) < 0) {
      setBookingError("Invalid event price. Please try again.");
      return;
    }

    setSubmitting(true);

    try {
      const storedBookings = localStorage.getItem(BOOKINGS_KEY);
      const oldBookings = storedBookings
        ? JSON.parse(storedBookings)
        : [];

      if (!Array.isArray(oldBookings)) {
        throw new Error("Invalid booking data.");
      }

      // CHECK SEAT AVAILABILITY

      const alreadyBooked = oldBookings
        .filter(
          (booking) =>
            String(booking.eventId) === String(id) &&
            booking.status !== "Cancelled"
        )
        .flatMap((booking) =>
          Array.isArray(booking.seats) ? booking.seats : []
        );

      const unavailableSeats = [
        ...RESERVED_SEATS,
        ...alreadyBooked,
      ];

      const conflict = selectedSeats.some((seat) =>
        unavailableSeats.includes(seat)
      );

      if (conflict) {
        setBookingError(
          "One or more selected seats are no longer available. Please select again."
        );
        return;
      }

      // CREATE BOOKING ID

      const bookingId =
        "EE" +
        Date.now() +
        Math.floor(Math.random() * 1000);

      // CREATE BOOKING

      const booking = {
        bookingId,
        eventId: event.id,
        eventTitle: event.title,
        date: event.date,
        time: event.time,
        venue: event.venue,
        seats: selectedSeats,
        tickets: selectedSeats.length,
        totalPrice,
        customerName: normalizedName,
        customerEmail: accountEmail,
        customerPhone: normalizedPhone,
        bookingDate: new Date().toISOString(),
        status: "Confirmed",
      };

      // SAVE BOOKING

      localStorage.setItem(
        BOOKINGS_KEY,
        JSON.stringify([...oldBookings, booking])
      );

      // NOTIFY OTHER COMPONENTS

      window.dispatchEvent(
        new Event("eventease-bookings-updated")
      );

      // NAVIGATE TO CONFIRMATION

      navigate(`/booking-confirmation/${bookingId}`, {
        replace: true,
        state: { booking },
      });
    } catch (err) {
      console.error("Booking Error:", err);

      setBookingError(
        "Unable to complete booking. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="not-found" role="status">
        <h2>Loading Checkout...</h2>
        <p>Please wait.</p>
      </div>
    );
  }

  // API ERROR

  if (error) {
    return (
      <div className="not-found" role="alert">
        <h2>Something Went Wrong!</h2>
        <p>{error}</p>

        <button
          type="button"
          className="select-seat-btn"
          onClick={handleRetry}
        >
          Retry ↻
        </button>

        <br />
        <br />

        <Link to="/events">Back to Events</Link>
      </div>
    );
  }

  // EVENT NOT FOUND

  if (!event) {
    return (
      <div className="not-found">
        <h2>Event Not Found</h2>
        <p>This event may have been removed.</p>

        <Link to="/events">Back to Events</Link>
      </div>
    );
  }

  // NO SEATS SELECTED

  if (selectedSeats.length === 0) {
    return (
      <div className="not-found">
        <h2>No Seats Selected</h2>
        <p>Please select your seats first.</p>

        <Link to={`/events/${event.id}/seats`}>
          Select Seats
        </Link>
      </div>
    );
  }

  return (
    <main className="checkout-page">

      {/* HEADER */}

      <div className="checkout-header">
        <span>COMPLETE YOUR BOOKING</span>
        <h1>Checkout</h1>
        <p>Enter your details to confirm your tickets.</p>
      </div>

      <div className="checkout-container">

        {/* CUSTOMER FORM */}

        <form
          className="checkout-form"
          onSubmit={handleBooking}
        >
          <div className="checkout-card">
            <h2>Your Information</h2>

            <div className="form-group">
              <label htmlFor="customer-name">
                Full Name
              </label>

              <input
                id="customer-name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={80}
                autoComplete="name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="customer-email">
                Email Address
              </label>

              <input
                id="customer-email"
                type="email"
                value={currentUser?.email || ""}
                readOnly
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="customer-phone">
                Phone Number
              </label>

              <input
                id="customer-phone"
                type="tel"
                placeholder="Enter 10-digit phone number"
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value.replace(/\D/g, "").slice(0, 10)
                  )
                }
                pattern="[0-9]{10}"
                maxLength={10}
                autoComplete="tel"
                required
              />
            </div>
          </div>

          {/* BOOKING ERROR */}

          {bookingError && (
            <div className="form-error" role="alert">
              {bookingError}

              {bookingError.includes("no longer available") && (
                <Link
                  to={`/events/${event.id}/seats`}
                  className="checkout-error-link"
                >
                  Choose different seats
                </Link>
              )}
            </div>
          )}

          {/* CONFIRM BUTTON */}

          <button
            type="submit"
            className="confirm-booking-btn"
            disabled={submitting}
          >
            {submitting
              ? "Processing..."
              : "Confirm Booking →"}
          </button>
        </form>

        {/* ORDER SUMMARY */}

        <div className="order-summary">
          <h2>Booking Summary</h2>

          <div className="summary-event">
            {event.image ? (
              <img
                src={event.image}
                alt={event.title || "Event"}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="details-image-placeholder">
                🎟️
              </div>
            )}

            <div>
              <span>{event.category}</span>
              <h3>{event.title}</h3>
            </div>
          </div>

          <div className="checkout-info">
            <div>
              <span>Date</span>
              <strong>{event.date || "Not available"}</strong>
            </div>

            <div>
              <span>Time</span>
              <strong>{event.time || "Not available"}</strong>
            </div>

            <div>
              <span>Venue</span>
              <strong>{event.venue || "Not available"}</strong>
            </div>
          </div>

          <div className="checkout-seats">
            <span>Selected Seats</span>

            <div>
              {selectedSeats.map((seat) => (
                <span key={seat}>{seat}</span>
              ))}
            </div>
          </div>

          <div className="checkout-total">
            <span>{selectedSeats.length} Ticket(s)</span>

            <strong>
              ₹{totalPrice.toLocaleString("en-IN")}
            </strong>
          </div>

          <p className="checkout-note">
            Your booking will be saved after confirmation.
          </p>
        </div>
      </div>
    </main>
  );
}

export default Checkout;