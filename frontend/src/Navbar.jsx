/** @format */

import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  let token = localStorage.getItem("token");
  if (token) {
    try {
      const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(part));
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        token = null;
      }
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      token = null;
    }
  }

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!token) {
    return null;
  }
  return (
    <nav className="navbar">
      <span
        style={{ fontWeight: "bold", fontSize: "18px", marginRight: "20px" }}>
        🏨 Hotel Management
      </span>
      <Link to="/rooms">Rooms</Link>
      <Link to="/my-bookings">My Bookings</Link>
      {isAdmin && <Link to="/add-room">Add Room</Link>}
      {isAdmin && <Link to="/admin-bookings">Booking History</Link>}
      {isAdmin && <Link to="/dashboard">Dashboard</Link>}
      <button onClick={handleLogout} style={{ marginLeft: "auto" }}>
        Logout
      </button>
    </nav>
  );
}

export default Navbar;
