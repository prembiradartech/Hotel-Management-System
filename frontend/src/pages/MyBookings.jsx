/** @format */

import { useEffect, useState } from "react";
import api from "../api";

function MyBookings() {
  const [cancellingId, setCancellingId] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBookings = async () => {
      try {
        const res = await api.get("/bookings/my");
        setBookings(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load bookings");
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
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  const handlePay = async (id) => {
    try {
      await api.put(`/bookings/${id}/pay`);
      setBookings(
        bookings.map((b) =>
          b._id === id ? { ...b, paymentStatus: "Paid" } : b,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not pay for booking");
    }
  };

  return (
    <div className="page">
      <h2>My Bookings</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {bookings.length === 0 && !error && <p>No bookings yet.</p>}

      {bookings.map((b) => (
        <div key={b._id} className="card">
          <h3>
            {b.room ?
              `Room ${b.room.roomNumber} (${b.room.type})`
            : "Room no longer available"}
          </h3>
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
        </div>
      ))}
    </div>
  );
}

export default MyBookings;
