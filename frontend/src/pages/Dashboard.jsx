/** @format */

import { useEffect, useState } from "react";
import api from "../api";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/bookings/stats/summary");
        setStats(res.data);
      } catch (err) {
        if (!err.response) {
          setError("Server is waking up. Please wait a minute and try again.");
        } else if (err.response.status === 403) {
          setError("Only admins can view the dashboard.");
        } else {
          setError(err.response.data?.message || "Could not load dashboard");
        }
      }
    };
    load();
  }, []);

  if (error) {
    return (
      <div className="dash-page">
        <p style={{ color: "red" }}>{error}</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="dash-page">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const cards = [
    { icon: "🛏️", label: "Total rooms", value: stats.totalRooms },
    { icon: "✅", label: "Available rooms", value: stats.availableRooms },
    { icon: "📖", label: "Total bookings", value: stats.totalBookings },
    {
      icon: "💰",
      label: "Revenue (paid)",
      value: "₹" + Number(stats.revenue).toLocaleString("en-IN"),
    },
  ];

  const statuses = ["Pending", "Confirmed", "Completed", "Cancelled"];
  const maxCount = Math.max(1, ...statuses.map((s) => stats.byStatus[s] || 0));

  return (
    <div className="dash-page">
      <h2 className="dash-title">Admin Dashboard</h2>

      <div className="dash-grid">
        {cards.map((c) => (
          <div key={c.label} className="dash-card">
            <div className="dash-icon">{c.icon}</div>
            <div className="dash-value">{c.value}</div>
            <div className="dash-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="dash-panel">
        <h3>Bookings by status</h3>
        {statuses.map((s) => {
          const count = stats.byStatus[s] || 0;
          return (
            <div key={s} className="dash-row">
              <span className="dash-row-label">{s}</span>
              <div className="dash-bar-track">
                <div
                  className="dash-bar"
                  style={{ width: (count / maxCount) * 100 + "%" }}
                />
              </div>
              <span className="dash-row-count">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dashboard;
