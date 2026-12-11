import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getEventById,
  updateEvent,
} from "../services/api";

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState({
    title: "",
    category: "Music",
    price: "",
    image: "",
    description: "",
    rating: "4.5",
    date: "",
    time: "",
    venue: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // ================= FETCH EVENT =================

  useEffect(() => {
    const controller = new AbortController();

    async function fetchEvent() {
      try {
        setLoading(true);
        setError("");

        const data = await getEventById(id, {
          signal: controller.signal,
        });

        if (!data || !data.id) {
          throw new Error("Event not found.");
        }

        setEvent({
          title: data.title || "",
          category: data.category || "Music",
          price: String(data.price ?? ""),
          image: data.image || "",
          description: data.description || "",
          rating: String(data.rating ?? "4.5"),
          date: data.date || "",
          time: data.time || "",
          venue: data.venue || "",
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Fetch event error:", err);
          setError("Unable to load event. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchEvent();

    return () => controller.abort();
  }, [id, retryCount]);

  // ================= HANDLE CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEvent((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "image") {
      setImageError(false);
    }
  };

  // ================= VALIDATE FORM =================

  const validateForm = () => {
    if (!event.title.trim()) {
      return "Please enter the event title.";
    }

    if (!event.price || Number(event.price) <= 0) {
      return "Ticket price must be greater than zero.";
    }

    if (!event.image.trim()) {
      return "Please enter an image URL.";
    }

    try {
      const imageURL = new URL(event.image);

      if (!["http:", "https:"].includes(imageURL.protocol)) {
        return "Please enter a valid image URL.";
      }
    } catch {
      return "Please enter a valid image URL.";
    }

    if (!event.description.trim()) {
      return "Please enter the event description.";
    }

    if (
      event.rating === "" ||
      Number(event.rating) < 0 ||
      Number(event.rating) > 5
    ) {
      return "Rating must be between 0 and 5.";
    }

    if (!event.date.trim()) {
      return "Please enter the event date.";
    }

    if (!event.time.trim()) {
      return "Please enter the event time.";
    }

    if (!event.venue.trim()) {
      return "Please enter the event venue.";
    }

    return "";
  };

  // ================= UPDATE EVENT =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");

      const updatedEvent = {
        title: event.title.trim(),
        category: event.category,
        price: Number(event.price),
        image: event.image.trim(),
        description: event.description.trim(),
        rating: Number(event.rating),
        date: event.date.trim(),
        time: event.time.trim(),
        venue: event.venue.trim(),
      };

      await updateEvent(id, updatedEvent);

      navigate("/manage-events");
    } catch (err) {
      console.error("Update event error:", err);
      setError("Unable to update event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="no-events">
        <h2>Loading Event...</h2>
        <p>Please wait while event details are fetched.</p>
      </div>
    );
  }

  // ================= FETCH ERROR =================

  if (error && !event.title) {
    return (
      <div className="no-events">

        <h2>Unable to Load Event</h2>

        <p>{error}</p>

        <button
          type="button"
          className="view-event-btn"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try Again
        </button>

        <button
          type="button"
          className="view-event-btn"
          onClick={() => navigate("/manage-events")}
        >
          Back to Manage Events
        </button>

      </div>
    );
  }

  // ================= RENDER FORM =================

  return (
    <div className="add-event-page">

      <div className="add-event-container">

        <div className="add-event-header">

          <span className="section-label">
            EVENT MANAGEMENT
          </span>

          <h1>Edit Event</h1>

          <p>
            Update your event information below.
          </p>

        </div>

        {/* Error Message */}

        {error && (
          <div className="form-error" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Title */}

          <label htmlFor="title">
            Event Title
          </label>

          <input
            id="title"
            type="text"
            name="title"
            placeholder="Event Title"
            value={event.title}
            onChange={handleChange}
            maxLength={100}
            required
          />

          {/* Category */}

          <label htmlFor="category">
            Event Category
          </label>

          <select
            id="category"
            name="category"
            value={event.category}
            onChange={handleChange}
            required
          >
            <option value="Music">Music</option>
            <option value="Movies">Movies</option>
            <option value="Sports">Sports</option>
            <option value="Comedy">Comedy</option>
            <option value="Theatre">Theatre</option>
          </select>

          {/* Price */}

          <label htmlFor="price">
            Ticket Price (₹)
          </label>

          <input
            id="price"
            type="number"
            name="price"
            placeholder="Ticket Price"
            min="1"
            value={event.price}
            onChange={handleChange}
            required
          />

          {/* Image */}

          <label htmlFor="image">
            Event Image URL
          </label>

          <input
            id="image"
            type="url"
            name="image"
            placeholder="Image URL"
            value={event.image}
            onChange={handleChange}
            required
          />

          {/* Image Preview */}

          {event.image.trim() && (
            <div className="event-image-preview">

              {!imageError ? (
                <img
                  src={event.image}
                  alt="Event preview"
                  onError={() => setImageError(true)}
                />
              ) : (
                <p>Unable to load image preview.</p>
              )}

            </div>
          )}

          {/* Description */}

          <label htmlFor="description">
            Event Description
          </label>

          <textarea
            id="description"
            name="description"
            placeholder="Event Description"
            value={event.description}
            onChange={handleChange}
            rows="5"
            maxLength={1000}
            required
          />

          {/* Rating */}

          <label htmlFor="rating">
            Event Rating (0-5)
          </label>

          <input
            id="rating"
            type="number"
            name="rating"
            placeholder="Rating"
            min="0"
            max="5"
            step="0.1"
            value={event.rating}
            onChange={handleChange}
            required
          />

          {/* Date */}

          <label htmlFor="date">
            Event Date
          </label>

          <input
            id="date"
            type="text"
            name="date"
            placeholder="Event Date"
            value={event.date}
            onChange={handleChange}
            required
          />

          {/* Time */}

          <label htmlFor="time">
            Event Time
          </label>

          <input
            id="time"
            type="text"
            name="time"
            placeholder="Event Time"
            value={event.time}
            onChange={handleChange}
            required
          />

          {/* Venue */}

          <label htmlFor="venue">
            Event Venue
          </label>

          <input
            id="venue"
            type="text"
            name="venue"
            placeholder="Event Venue"
            value={event.venue}
            onChange={handleChange}
            required
          />

          {/* Buttons */}

          <div className="add-event-actions">

            <button
              type="submit"
              disabled={saving}
            >
              {saving ? "Updating Event..." : "Update Event"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/manage-events")}
              disabled={saving}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default EditEvent;