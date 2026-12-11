const API_URL = "http://localhost:3000/events";

// GET: Fetch all events
export async function getEvents(options = {}) {
  const response = await fetch(API_URL, {
    signal: options.signal
  });

  if (!response.ok) {
    throw new Error("Failed to fetch events");
  }

  return response.json();
}

// GET: Fetch one event
export async function getEventById(id, options = {}) {
  const response = await fetch(`${API_URL}/${id}`, {
    signal: options.signal
  });

  if (!response.ok) {
    throw new Error("Event not found");
  }

  return response.json();
}

// POST: Add event
export async function addEvent(event) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    throw new Error("Failed to add event");
  }

  return response.json();
}

// PUT: Update event
export async function updateEvent(id, event) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(event)
  });

  if (!response.ok) {
    throw new Error("Failed to update event");
  }

  return response.json();
}

// DELETE: Delete event
export async function deleteEvent(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw new Error("Failed to delete event");
  }

  return true;
}