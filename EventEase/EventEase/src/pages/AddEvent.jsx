import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addEvent } from "../services/api";

function AddEvent() {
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

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  // ================= HANDLE INPUT =================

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
      return "Please enter an event image URL.";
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

  // ================= SUBMIT FORM =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const newEvent = {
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

      await addEvent(newEvent);

      navigate("/manage-events");
    } catch (err) {
      console.error("Add event error:", err);
      setError("Unable to add event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ================= RENDER =================

  return (
    <div className="add-event-page">

      <div className="add-event-container">

        <div className="add-event-header">

          <span className="section-label">
            EVENT MANAGEMENT
          </span>

          <h1>Add New Event</h1>

          <p>
            Enter the event details below to publish
            a new event on EventEase.
          </p>

        </div>

        {/* Error Message */}

        {error && (
          <div className="form-error" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* Event Title */}

          <label htmlFor="title">
            Event Title
          </label>

          <input
            id="title"
            type="text"
            name="title"
            placeholder="Enter event title"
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
            placeholder="Enter ticket price"
            min="1"
            value={event.price}
            onChange={handleChange}
            required
          />

          {/* Image URL */}

          <label htmlFor="image">
            Event Image URL
          </label>

          <input
            id="image"
            type="url"
            name="image"
            placeholder="https://example.com/image.jpg"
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
            placeholder="Describe your event..."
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
            placeholder="e.g. 20 Dec 2026"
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
            placeholder="e.g. 7:00 PM"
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
            placeholder="Enter event venue"
            value={event.venue}
            onChange={handleChange}
            required
          />

          {/* Buttons */}

          <div className="add-event-actions">

            <button
              type="submit"
              disabled={loading}
            >
              {loading ? "Adding Event..." : "Add Event"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/manage-events")}
              disabled={loading}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

export default AddEvent;