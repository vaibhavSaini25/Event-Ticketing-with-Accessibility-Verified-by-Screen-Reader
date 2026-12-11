import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents, deleteEvent } from "../services/api";

function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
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
        console.error("Manage events error:", err);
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

  // DELETE EVENT

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      await deleteEvent(id);

      setEvents((previousEvents) =>
        previousEvents.filter(
          (event) => String(event.id) !== String(id)
        )
      );
    } catch (err) {
      console.error("Delete event error:", err);
      setError("Unable to delete event. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  // EVENT STATISTICS

  const musicEvents = events.filter(
    (event) => event.category?.toLowerCase() === "music"
  ).length;

  const sportsEvents = events.filter(
    (event) => event.category?.toLowerCase() === "sports"
  ).length;

  // INLINE STYLES

  const pageStyle = {
    width: "100%",
    maxWidth: "1200px",
    minHeight: "80vh",
    margin: "0 auto",
    padding: "40px 24px 60px",
    boxSizing: "border-box",
    color: "#111827",
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "20px",
    marginBottom: "35px",
  };

  const summaryStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "35px",
  };

  const statStyle = {
    background: "#ffffff",
    padding: "25px",
    borderRadius: "12px",
    borderLeft: "4px solid #f59e0b",
    boxShadow: "0 4px 15px rgba(0,0,0,0.07)",
  };

  const tableWrapperStyle = {
    width: "100%",
    overflowX: "auto",
    background: "#ffffff",
    borderRadius: "12px",
    padding: "15px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
  };

  const tableStyle = {
    width: "100%",
    minWidth: "750px",
    borderCollapse: "collapse",
    textAlign: "left",
  };

  const cellStyle = {
    padding: "16px",
    borderBottom: "1px solid #eeeeee",
    verticalAlign: "middle",
  };

  const buttonStyle = {
    padding: "9px 13px",
    borderRadius: "6px",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: "bold",
    border: "none",
    cursor: "pointer",
    display: "inline-block",
  };

  // LOADING STATE

  if (loading) {
    return (
      <div style={pageStyle}>
        <h2 style={{ textAlign: "center", padding: "60px 0" }}>
          Loading events...
        </h2>
      </div>
    );
  }

  return (
    <div style={pageStyle}>

      {/* HEADER */}

      <div style={headerStyle}>
        <div>
          <span
            style={{
              color: "#d97706",
              fontWeight: "bold",
              letterSpacing: "2px",
              fontSize: "13px",
            }}
          >
            EVENT MANAGEMENT
          </span>

          <h1 style={{ fontSize: "32px", margin: "10px 0" }}>
            Manage Events
          </h1>

          <p style={{ color: "#6b7280", margin: 0 }}>
            Manage all your EventEase events here.
          </p>
        </div>

        <Link
          to="/add-event"
          style={{
            ...buttonStyle,
            background: "#111827",
            color: "#ffffff",
            padding: "13px 20px",
            fontSize: "14px",
          }}
        >
          + Add New Event
        </Link>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          style={{
            background: "#fef2f2",
            color: "#dc2626",
            padding: "15px",
            borderRadius: "8px",
            marginBottom: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <span>{error}</span>

          <button
            type="button"
            onClick={handleRetry}
            style={{
              ...buttonStyle,
              background: "#c62828",
              color: "white",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div style={summaryStyle}>
        {[
          { title: "Total Events", count: events.length, icon: "🎟️" },
          { title: "Music Events", count: musicEvents, icon: "🎵" },
          { title: "Sports Events", count: sportsEvents, icon: "🏆" },
        ].map((item) => (
          <div key={item.title} style={statStyle}>
            <div style={{ fontSize: "28px" }}>{item.icon}</div>

            <h2 style={{ fontSize: "30px", margin: "12px 0 5px" }}>
              {item.count}
            </h2>

            <p style={{ color: "#6b7280", margin: 0 }}>
              {item.title}
            </p>
          </div>
        ))}
      </div>

      {/* EVENTS TABLE */}

      {events.length === 0 ? (
        <div
          style={{
            background: "#ffffff",
            padding: "55px 20px",
            borderRadius: "12px",
            textAlign: "center",
            boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
          }}
        >
          <h2>No Events Available</h2>

          <p style={{ color: "#6b7280" }}>
            Add your first event to get started.
          </p>

          <Link
            to="/add-event"
            style={{
              ...buttonStyle,
              background: "#111827",
              color: "#ffffff",
              padding: "12px 20px",
            }}
          >
            + Add Event
          </Link>
        </div>
      ) : (
        <div style={tableWrapperStyle}>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                {[
                  "Event",
                  "Category",
                  "Date",
                  "Price",
                  "Rating",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      ...cellStyle,
                      fontSize: "14px",
                      color: "#374151",
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td style={cellStyle}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        minWidth: "190px",
                      }}
                    >
                      {event.image ? (
                        <img
                          src={event.image}
                          alt={event.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          style={{
                            width: "65px",
                            height: "50px",
                            minWidth: "65px",
                            objectFit: "cover",
                            borderRadius: "7px",
                            display: "block",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "65px",
                            height: "50px",
                            minWidth: "65px",
                            display: "grid",
                            placeItems: "center",
                            background: "#f3f4f6",
                            borderRadius: "7px",
                          }}
                        >
                          🎟️
                        </div>
                      )}

                      <strong>{event.title}</strong>
                    </div>
                  </td>

                  <td style={cellStyle}>
                    {event.category}
                  </td>

                  <td style={cellStyle}>
                    {event.date}
                  </td>

                  <td style={cellStyle}>
                    ₹{Number(event.price || 0).toLocaleString("en-IN")}
                  </td>

                  <td style={cellStyle}>
                    ⭐ {event.rating ?? "N/A"}
                  </td>

                  <td style={cellStyle}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <Link
                        to={`/edit-event/${event.id}`}
                        style={{
                          ...buttonStyle,
                          background: "#e8efff",
                          color: "#2456b8",
                        }}
                      >
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled={deletingId !== null}
                        onClick={() => handleDelete(event.id)}
                        style={{
                          ...buttonStyle,
                          background: "#ffe8e8",
                          color: "#c62828",
                          opacity: deletingId !== null ? 0.6 : 1,
                        }}
                      >
                        {String(deletingId) === String(event.id)
                          ? "Deleting..."
                          : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ManageEvents;