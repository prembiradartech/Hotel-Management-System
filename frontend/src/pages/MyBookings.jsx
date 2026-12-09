/** @format */

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api";
import { useToast } from "../Toast";
import { getBookingCode, copyText } from "../bookingCode";

function MyBookings() {
  const { showToast } = useToast();
  const [cancellingId, setCancellingId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const res = await api.get("/bookings/my");
        setBookings(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load bookings");
      } finally {
        setLoading(false);
      }
    };

    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (cancellingId) return;
    setCancellingId(id);
    setError("");
    try {
      await api.put(`/bookings/${id}/cancel`);
      setBookings(
        bookings.map((b) =>
          b._id === id ?
            {
              ...b,
              status: "Cancelled",
              paymentStatus:
                b.paymentStatus === "Paid" ? "Refunded" : b.paymentStatus,
            }
          : b,
        ),
      );
      showToast("Booking cancelled");
    } catch (err) {
      const msg = err.response?.data?.message || "Could not cancel booking";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handlePay = async (id) => {
    try {
      await api.put(`/bookings/${id}/pay`);
      setBookings(
        bookings.map((b) =>
          b._id === id ?
            { ...b, paymentStatus: "Paid", status: "Confirmed" }
          : b,
        ),
      );
      showToast("Payment received ✅");
    } catch (err) {
      const msg = err.response?.data?.message || "Could not pay for booking";
      setError(msg);
      showToast(msg, "error");
    }
  };

  const handleCopy = async (b) => {
    const ok = await copyText(getBookingCode(b));
    showToast(
      ok ? "Booking code copied" : "Could not copy the code",
      ok ? "success" : "error",
    );
  };

  return (
    <div className="page">
      <h2>My Bookings</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {loading && (
        <>
          <p className="slow-note">
            Loading your bookings. The first visit can take up to a minute.
          </p>
          <div className="card">
            <div className="skeleton skeleton-line" style={{ width: "50%" }} />
            <div className="skeleton skeleton-line" style={{ width: "70%" }} />
            <div className="skeleton skeleton-line" style={{ width: "40%" }} />
          </div>
        </>
      )}

      {!loading && bookings.length === 0 && !error && (
        <p>No bookings yet. Pick a room on the Rooms page to make one.</p>
      )}

      {bookings.map((b, i) => (
        <motion.div
          key={b._id}
          className="card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: Math.min(i, 5) * 0.05 }}>
          <h3>
            {b.room ?
              `Room ${b.room.roomNumber} (${b.room.type})`
            : "Room no longer available"}
          </h3>
          <p>
            Booking code:{" "}
            <span className="booking-code">{getBookingCode(b)}</span>{" "}
            <button className="copy-btn" onClick={() => handleCopy(b)}>
              Copy
            </button>
          </p>
          <p>
            {new Date(b.checkIn).toLocaleDateString()} to{" "}
            {new Date(b.checkOut).toLocaleDateString()}
          </p>
          <p>Guests: {b.guests}</p>
          <p>Total: ₹{b.totalPrice}</p>
          <p>
            Status:{" "}
            <span className={`badge badge-${b.status}`}>{b.status}</span>
          </p>
          <p>
            Payment:{" "}
            <span className={`badge badge-${b.paymentStatus}`}>
              {b.paymentStatus}
            </span>
          </p>
          {(b.status === "Pending" || b.status === "Confirmed") && (
            <button
              onClick={() => handleCancel(b._id)}
              disabled={cancellingId === b._id}>
              {cancellingId === b._id ? "Cancelling..." : "Cancel booking"}
            </button>
          )}
          {b.status !== "Cancelled" && b.paymentStatus === "Unpaid" && (
            <button onClick={() => handlePay(b._id)}>Pay now</button>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export default MyBookings;
