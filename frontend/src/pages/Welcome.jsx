/** @format */

import { Link } from "react-router-dom";

function Welcome() {
  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    user = {};
  }
  const name = user.name || user.user?.name || "Guest";
  const isAdmin =
    user.role === "admin" ||
    user.user?.role === "admin" ||
    user.isAdmin === true;

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning"
    : hour < 17 ? "Good afternoon"
    : "Good evening";

  const cards = [
    {
      icon: "🛏️",
      title: "Browse Rooms",
      text: "Find the perfect room for your stay.",
      to: "/rooms",
    },
    {
      icon: "📖",
      title: "My Bookings",
      text: "See your bookings and booking codes.",
      to: "/my-bookings",
    },
  ];
  if (isAdmin) {
    cards.push(
      {
        icon: "➕",
        title: "Add Room",
        text: "Add a new room to the hotel.",
        to: "/add-room",
      },
      {
        icon: "📋",
        title: "All Bookings",
        text: "Manage every guest booking.",
        to: "/admin-bookings",
      },
      {
        icon: "📊",
        title: "Dashboard",
        text: "See rooms, bookings and revenue at a glance.",
        to: "/dashboard",
      },
    );
  }

  return (
    <div className="welcome-page">
      <div className="welcome-hero">
        <span className="welcome-badge">🏨 Hotel Management</span>
        <h1 className="welcome-title">
          {greeting}, {name} 👋
        </h1>
        <p className="welcome-sub">
          Glad to have you here. Pick a room, check the booked dates and get
          your booking code in seconds.
        </p>
        <Link to="/rooms" className="welcome-cta">
          Continue to Rooms →
        </Link>
      </div>

      <div className="welcome-grid">
        {cards.map((c, i) => (
          <Link
            key={c.to}
            to={c.to}
            className="welcome-card"
            style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
            <div className="welcome-icon">{c.icon}</div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Welcome;
