/** @format */

import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";

function AdminBookings() {
  const [activeTab, setActiveTab] = useState("Confirmed");
  const shownStatus = (b) => {
    if (b.status === "Cancelled") return "Cancelled";
    if (b.status === "Completed" || new Date(b.checkOut) < new Date())
      return "Completed";
    if (b.paymentStatus === "Paid") return "Confirmed";
    return "Pending";
  };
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
      <h2>Booking History</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {bookings.length === 0 && !error && <p>No bookings yet.</p>}

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          margin: "20px 0",
        }}>
        {["Pending", "Confirmed", "Cancelled", "Completed"].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setActiveTab(s)}
            style={{
              height: "44px",
              padding: "0 22px",
              borderRadius: "999px",
              border: "1px solid rgba(139, 124, 255, 0.8)",
              background:
                activeTab === s ?
                  "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                : "transparent",
              color: activeTab === s ? "#fff" : "inherit",
              font: "inherit",
              fontWeight: 600,
              cursor: "pointer",
            }}>
            {s} ({bookings.filter((b) => shownStatus(b) === s).length})
          </button>
        ))}
      </div>

      {bookings.filter((b) => shownStatus(b) === activeTab).length === 0 && (
        <p>No {activeTab.toLowerCase()} bookings.</p>
      )}

      {bookings
        .filter((b) => shownStatus(b) === activeTab)
        .map((b) => (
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
                value={shownStatus(b)}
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
