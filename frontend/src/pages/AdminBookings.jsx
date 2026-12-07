/** @format */

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/bookings");
        setBookings(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load bookings");
      }
    };
    load();
  }, []);

  if (user?.role !== "admin") {
    return <Navigate to="/rooms" />;
  }

  const changeStatus = async (id, status) => {
    setError("");
    try {
      const res = await api.put(`/bookings/${id}/status`, { status });
      setBookings(
        bookings.map((b) =>
          b._id === id ? { ...b, status: res.data.status } : b,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  };

  const fmt = (d) => new Date(d).toLocaleDateString("en-GB");

  return (
    <div className="page">
      <h2>All Bookings</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {bookings.length === 0 && !error && <p>No bookings yet.</p>}

      {bookings.map((b) => (
        <div key={b._id} className="card">
          <h3>
            Room {b.room?.roomNumber} ({b.room?.type})
          </h3>
          <p>
            Customer: {b.user?.name} ({b.user?.email})
          </p>
          <p>
            {fmt(b.checkIn)} to {fmt(b.checkOut)}, {b.guests}{" "}
            {b.guests === 1 ? "guest" : "guests"}
          </p>
          <p>
            Total: ₹{b.totalPrice} | Payment: {b.paymentStatus}
          </p>
          <label>
            Status:{" "}
            <select
              value={b.status}
              onChange={(e) => changeStatus(b._id, e.target.value)}>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="Completed">Completed</option>
            </select>
          </label>
        </div>
      ))}
    </div>
  );
}

export default AdminBookings;
