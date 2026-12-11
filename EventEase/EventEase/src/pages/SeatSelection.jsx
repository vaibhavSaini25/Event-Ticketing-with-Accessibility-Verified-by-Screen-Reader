import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEventById } from "../services/api";

const RESERVED_SEATS = [
  "A3", "A7", "B2", "B6",
  "C4", "D1", "D7", "E5",
];

const ROWS = ["A", "B", "C", "D", "E"];
const SEATS_PER_ROW = 8;
const BOOKINGS_KEY = "eventEaseBookings";

function SeatSelection() {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState(RESERVED_SEATS);

  // GET BOOKINGS SAFELY FROM LOCAL STORAGE

  const refreshBookedSeats = useCallback(() => {
    try {
      const storedBookings = localStorage.getItem(BOOKINGS_KEY);

      const bookings = storedBookings
        ? JSON.parse(storedBookings)
        : [];

      if (!Array.isArray(bookings)) {
        throw new Error("Invalid booking data.");
      }

      const customerBookedSeats = bookings
        .filter(
          (booking) => String(booking.eventId) === String(id)
        )
        .flatMap((booking) =>
          Array.isArray(booking.seats) ? booking.seats : []
        );

      const updatedBookedSeats = [
        ...new Set([
          ...RESERVED_SEATS,
          ...customerBookedSeats,
        ]),
      ];

      setBookedSeats(updatedBookedSeats);

      setSelectedSeats((previousSeats) =>
        previousSeats.filter(
          (seat) => !updatedBookedSeats.includes(seat)
        )
      );
    } catch (err) {
      console.error("Unable to read bookings:", err);

      setBookedSeats(RESERVED_SEATS);

      setSelectedSeats((previousSeats) =>
        previousSeats.filter(
          (seat) => !RESERVED_SEATS.includes(seat)
        )
      );
    }
  }, [id]);

  // FETCH EVENT DETAILS

  const fetchEvent = useCallback(async (signal) => {
    try {
      const data = await getEventById(id, { signal });

      if (!data || typeof data !== "object") {
        throw new Error("Invalid event data.");
      }

      if (!signal.aborted) {
        setEvent(data);
        setError("");
      }
    } catch (err) {
      if (err.name !== "AbortError" && !signal.aborted) {
        console.error("Seat Selection API Error:", err);

        setEvent(null);
        setError("Unable to load event. Please try again.");
      }
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, [id]);

  // EVENT API EFFECT

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      setEvent(null);
      setSelectedSeats([]);

      fetchEvent(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchEvent, retryCount]);

  // SYNCHRONIZE BOOKING CHANGES

  useEffect(() => {
    const timer = window.setTimeout(() => {
      refreshBookedSeats();
    }, 0);

    const handleBookingUpdate = () => {
      refreshBookedSeats();
    };

    window.addEventListener("storage", handleBookingUpdate);

    window.addEventListener(
      "eventease-bookings-updated",
      handleBookingUpdate
    );

    return () => {
      window.clearTimeout(timer);

      window.removeEventListener("storage", handleBookingUpdate);

      window.removeEventListener(
        "eventease-bookings-updated",
        handleBookingUpdate
      );
    };
  }, [refreshBookedSeats]);

  // SELECT OR DESELECT SEATS

  const handleSeatClick = (seat) => {
    if (bookedSeats.includes(seat)) {
      return;
    }

    setSelectedSeats((previousSeats) => {
      if (previousSeats.includes(seat)) {
        return previousSeats.filter((item) => item !== seat);
      }

      return [...previousSeats, seat];
    });
  };

  // RETRY EVENT FETCH

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setEvent(null);
    setSelectedSeats([]);
    setRetryCount((previousCount) => previousCount + 1);
  };

  // CALCULATE TOTAL PRICE

  const ticketPrice = Number(event?.price || 0);

  const totalPrice = selectedSeats.length * ticketPrice;

  // LOADING STATE

  if (loading) {
    return (
      <div className="not-found" role="status">
        <h2>Loading Seats...</h2>
        <p>Please wait while we load the seating arrangement.</p>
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
          className="select-seat-btn"
          onClick={handleRetry}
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

  // EVENT NOT FOUND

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
    <main className="seat-page">
      {/* PAGE HEADING */}

      <div className="seat-header">
        <p>SELECT YOUR SEATS</p>

        <h1>{event.title}</h1>

        <span>
          {event.date} • {event.time}
        </span>
      </div>

      <div className="seat-container">
        {/* SCREEN */}

        <div className="screen-area">
          <div className="screen">SCREEN</div>
          <p>All eyes this way</p>
        </div>

        {/* SEAT LEGEND */}

        <div className="seat-legend">
          <div>
            <span className="legend-seat available"></span>
            Available
          </div>

          <div>
            <span className="legend-seat selected"></span>
            Selected
          </div>

          <div>
            <span className="legend-seat booked"></span>
            Booked
          </div>
        </div>

        {/* SEAT ARRANGEMENT */}

        <div className="seats-area">
          <h3>Regular Seats</h3>

          {ROWS.map((row) => (
            <div className="seat-row" key={row}>
              <span className="row-name">{row}</span>

              {Array.from(
                { length: SEATS_PER_ROW },
                (_, index) => {
                  const seat = `${row}${index + 1}`;

                  const isBooked = bookedSeats.includes(seat);
                  const isSelected = selectedSeats.includes(seat);

                  return (
                    <button
                      type="button"
                      key={seat}
                      className={`seat ${
                        isBooked
                          ? "booked"
                          : isSelected
                            ? "selected"
                            : "available"
                      }`}
                      onClick={() => handleSeatClick(seat)}
                      disabled={isBooked}
                      aria-label={`Seat ${seat}, ${
                        isBooked
                          ? "booked"
                          : isSelected
                            ? "selected"
                            : "available"
                      }`}
                      aria-pressed={isSelected}
                    >
                      {index + 1}
                    </button>
                  );
                }
              )}

              <span className="row-name">{row}</span>
            </div>
          ))}
        </div>

        {/* BOOKING SUMMARY */}

        <div className="seat-summary">
          <div className="summary-left">
            <p>Selected Seats</p>

            {selectedSeats.length === 0 ? (
              <h3>No seats selected</h3>
            ) : (
              <div className="selected-list">
                {selectedSeats.map((seat) => (
                  <span key={seat}>{seat}</span>
                ))}
              </div>
            )}
          </div>

          <div className="summary-middle">
            <p>Tickets</p>
            <h3>{selectedSeats.length}</h3>
          </div>

          <div className="summary-price">
            <p>Total</p>

            <h2>
              ₹{totalPrice.toLocaleString("en-IN")}
            </h2>
          </div>

          {selectedSeats.length > 0 ? (
            <Link
              to={`/checkout/${event.id}`}
              state={{ selectedSeats }}
              className="continue-btn"
            >
              Continue →
            </Link>
          ) : (
            <button
              type="button"
              className="continue-btn disabled"
              disabled
            >
              Continue →
            </button>
          )}
        </div>

        {/* BACK BUTTON */}

        <div className="seat-back">
          <Link to={`/events/${event.id}`}>
            ← Back to Event Details
          </Link>
        </div>
      </div>
    </main>
  );
}

export default SeatSelection;