import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import SeatSelection from "./pages/SeatSelection";
import Checkout from "./pages/Checkout";
import BookingConfirmation from "./pages/BookingConfirmation";
import MyBookings from "./pages/MyBookings";
import About from "./pages/About";

import AddEvent from "./pages/AddEvent";
import EditEvent from "./pages/EditEvent";
import ManageEvents from "./pages/ManageEvents";

import Login from "./Login.jsx";
import Signup from "./Signup.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Pages requiring login */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />

          {/* Events */}
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/events/:id/seats" element={<SeatSelection />} />

          {/* Booking */}
          <Route path="/checkout/:id" element={<Checkout />} />
          <Route
            path="/booking-confirmation/:bookingId"
            element={<BookingConfirmation />}
          />
          <Route path="/my-bookings" element={<MyBookings />} />

          {/* Other pages */}
          <Route path="/about" element={<About />} />

          {/* Event management */}
          <Route path="/manage-events" element={<ManageEvents />} />
          <Route path="/add-event" element={<AddEvent />} />
          <Route path="/edit-event/:id" element={<EditEvent />} />
        </Route>

        {/* Unknown URLs */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;